import { randomUUID } from "node:crypto";
import { DOCUMENT_LABELS, DOCUMENT_TYPES, type AnalyzeEvent, type AuditReport, type DocumentType, type ProviderId, type ShipmentDocument } from "@/types/audit";
import { parsePdf, type ParsedPdf } from "@/lib/document-parser/pdf";
import { extractDocument } from "@/lib/ai";
import { AUDIT_CONFIG } from "@/lib/audit-engine/config";
import { reconcile } from "@/lib/audit-engine/reconcile";
import { assessRisk } from "@/lib/risk-engine";
import { hasPdfMagicHeader, MAX_PDF_BYTES } from "@/lib/validation/upload";

function makeAuditRef(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = randomUUID().slice(0, 4).toUpperCase();
  return `JH-${y}${m}${d}-${rand}`;
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Expected multipart/form-data with PDF uploads." }, { status: 400 });
  }

  const rawEngine = String(formData.get("engine") ?? "auto");
  const engineRequested: ProviderId | "auto" =
    rawEngine === "gemini" || rawEngine === "netra" || rawEngine === "rules" ? rawEngine : "auto";

  // Validate all 4 document slots upfront before starting the stream.
  const entries: Array<{ slot: DocumentType; file: File; bytes: Uint8Array }> = [];
  for (const slot of DOCUMENT_TYPES) {
    const val = formData.get(slot);
    if (!(val instanceof File)) {
      return Response.json(
        { error: `Missing required document: ${DOCUMENT_LABELS[slot]}.` },
        { status: 400 },
      );
    }
    if (val.size === 0) {
      return Response.json(
        { error: `${DOCUMENT_LABELS[slot]} (${val.name}) is empty.` },
        { status: 400 },
      );
    }
    if (val.size > MAX_PDF_BYTES) {
      return Response.json(
        { error: `${DOCUMENT_LABELS[slot]} exceeds the ${MAX_PDF_BYTES / (1024 * 1024)} MB limit.` },
        { status: 400 },
      );
    }
    const bytes = new Uint8Array(await val.arrayBuffer());
    if (!hasPdfMagicHeader(bytes)) {
      return Response.json(
        { error: `${DOCUMENT_LABELS[slot]} (${val.name}) is not a valid PDF file.` },
        { status: 400 },
      );
    }
    entries.push({ slot, file: val, bytes });
  }

  const encoder = new TextEncoder();
  const startedAt = Date.now();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: AnalyzeEvent) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };

      try {
        // Stage 1: Read PDF files
        send({ type: "stage", stage: "read", status: "active", detail: "Reading 4 uploaded PDF documents" });
        const parsedList: Array<{ slot: DocumentType; file: File; bytes: Uint8Array; parsed: ParsedPdf }> = [];
        for (const e of entries) {
          try {
            const parsed = await parsePdf(e.bytes);
            parsedList.push({ ...e, parsed });
          } catch {
            parsedList.push({
              ...e,
              parsed: { pageCount: 1, pages: [[]], hasTextLayer: false },
            });
          }
        }
        send({
          type: "stage",
          stage: "read",
          status: "done",
          detail: `${parsedList.reduce((sum, x) => sum + x.parsed.pageCount, 0)} page(s) read across 4 files`,
        });

        // Stage 2: Identify & Stage 3: Extract
        send({ type: "stage", stage: "identify", status: "active", detail: "Identifying document types and layout structure" });
        send({ type: "stage", stage: "extract", status: "active", detail: "Extracting structured shipment fields" });

        const documents: ShipmentDocument[] = [];
        for (const item of parsedList) {
          const doc = await extractDocument({
            bytes: item.bytes,
            fileName: item.file.name,
            fileSize: item.file.size,
            slotType: item.slot,
            parsed: item.parsed,
            requestedProvider: engineRequested,
          });
          documents.push(doc);
          send({
            type: "doc",
            documentType: item.slot,
            status: doc.extractionStatus === "failed" ? "failed" : "done",
            method: doc.method,
            detail:
              doc.extractionStatus === "failed"
                ? doc.error ?? "Extraction failed"
                : `${doc.method === "rules" ? "Deterministic parser" : doc.model ?? doc.method} · ${doc.durationMs}ms`,
          });
        }

        send({ type: "stage", stage: "identify", status: "done", detail: "Document types verified" });
        send({ type: "stage", stage: "extract", status: "done", detail: "Structured fields extracted & schema-validated" });

        // Stage 4: Normalize
        send({ type: "stage", stage: "normalize", status: "active", detail: "Normalizing weights, HS codes, B/L references & party names" });
        // Stage 5: Reconcile (deterministic)
        send({ type: "stage", stage: "normalize", status: "done" });
        send({ type: "stage", stage: "reconcile", status: "active", detail: "Running deterministic cross-document rules" });

        const { findings, summary, status } = reconcile(documents, AUDIT_CONFIG);
        send({
          type: "stage",
          stage: "reconcile",
          status: "done",
          detail: `${summary.match} match · ${summary.minor} minor · ${summary.critical} critical`,
        });

        // Stage 6: Risk estimation
        send({ type: "stage", stage: "risk", status: "active", detail: "Calculating indicative financial exposure" });
        const risk = assessRisk(findings, status);
        send({ type: "stage", stage: "risk", status: "done" });

        const blDoc = documents.find((d) => d.documentType === "bill_of_lading") ?? documents[0];
        const shipmentRef =
          blDoc?.fields.blNumber.value ??
          documents.find((d) => d.fields.blNumber.value)?.fields.blNumber.value ??
          null;

        const report: AuditReport = {
          id: randomUUID().slice(0, 12),
          reference: makeAuditRef(),
          createdAt: new Date().toISOString(),
          durationMs: Date.now() - startedAt,
          engineRequested,
          shipmentRef,
          documents,
          findings,
          summary,
          status,
          risk,
          thresholds: {
            weightTolerancePct: AUDIT_CONFIG.weightTolerancePct,
            minConfidence: AUDIT_CONFIG.minConfidence,
          },
        };

        send({ type: "result", report });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unexpected error during document audit.";
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
