import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { normalizeBl, normalizeCompany, normalizeHs, parseNumber } from "@/lib/audit-engine/normalize";
import { reconcile } from "@/lib/audit-engine/reconcile";
import { assessRisk } from "@/lib/risk-engine";
import { parsePdf } from "@/lib/document-parser/pdf";
import { detectDocumentType, extractWithRules } from "@/lib/ai/providers/rules";
import { DEMO_SHIPMENT_DOCS } from "@/lib/demo/manifest";
import { generateCorrectionLetter } from "@/lib/letter-generator";
import type { AuditReport, ShipmentDocument } from "@/types/audit";

describe("normalization", () => {
  it("normalizes Indonesian & English numbers", () => {
    expect(parseNumber("12,500.00 KGS")).toBe(12500);
    expect(parseNumber("12.500,00")).toBe(12500);
    expect(parseNumber("45.000,00")).toBe(45000);
    expect(parseNumber("480 CT (Karton)")).toBe(480);
    expect(parseNumber("not a number")).toBeNull();
  });

  it("normalizes company names without conflating PT and CV", () => {
    expect(normalizeCompany("PT. MAJU JAYA INDONESIA")).toBe(normalizeCompany("PT MAJU JAYA INDONESIA"));
    expect(normalizeCompany("Shenzhen Co., Limited")).toBe(normalizeCompany("SHENZHEN CO LTD"));
    expect(normalizeCompany("PT Maju Jaya")).not.toBe(normalizeCompany("CV Maju Jaya"));
  });

  it("normalizes B/L and HS codes", () => {
    expect(normalizeBl("MAEU-123456789")).toBe("MAEU123456789");
    expect(normalizeHs("8471.30.10")).toBe("84713010");
  });
});

describe("end-to-end demo PDF pipeline", () => {
  it("extracts all 4 demo PDFs, finds 3 CRITICAL + 1 MINOR, calculates risk, and drafts a letter", async () => {
    const docs: ShipmentDocument[] = [];
    for (const entry of DEMO_SHIPMENT_DOCS) {
      const bytes = new Uint8Array(readFileSync(resolve(process.cwd(), "public", entry.url.slice(1))));
      const parsed = await parsePdf(bytes);
      expect(parsed.hasTextLayer).toBe(true);
      const detected = detectDocumentType(parsed);
      expect(detected).toBe(entry.documentType);
      const fields = extractWithRules(parsed);
      docs.push({
        documentType: entry.documentType,
        detectedType: detected,
        fileName: entry.fileName,
        fileSize: bytes.length,
        pageCount: parsed.pageCount,
        hasTextLayer: parsed.hasTextLayer,
        extractionStatus: "completed",
        method: "rules",
        model: null,
        durationMs: 1,
        fields,
      });
    }

    const { findings, summary, status } = reconcile(docs);
    expect(status).toBe("ACTION_REQUIRED");
    expect(summary.critical).toBe(3);
    expect(summary.minor).toBe(1);
    expect(summary.match).toBe(3);

    const byField = Object.fromEntries(findings.map((f) => [f.field, f]));
    expect(byField.blNumber.severity).toBe("MATCH");
    expect(byField.consignee.severity).toBe("MINOR"); // PT. MAJU JAYA vs PT MAJU JAYA
    expect(byField.hsCode.severity).toBe("CRITICAL"); // 8471.30.90 vs 8471.30.10
    expect(byField.grossWeightKg.severity).toBe("CRITICAL"); // 12,800 vs 12,500 (+2.4%)
    expect(byField.grossWeightKg.discrepancyPct).toBeCloseTo(2.4, 2);
    expect(byField.netWeightKg.severity).toBe("MATCH");
    expect(byField.totalPackages.severity).toBe("CRITICAL"); // 480 vs 500
    expect(byField.declaredValue.severity).toBe("MATCH"); // USD 45,000 FOB

    const risk = assessRisk(findings, status);
    expect(risk.status).toBe("estimated");
    // 3 days * 2.5M (delay=7.5M) + BL 1.5M + PIB 0.75M (rev=2.25M) + 2 PIB criticals * 5M (admin=10M) = 19.75M
    expect(risk.totalIdr).toBe(19_750_000);

    const report: AuditReport = {
      id: "test-1",
      reference: "JH-TEST-001",
      createdAt: new Date().toISOString(),
      durationMs: 10,
      engineRequested: "rules",
      shipmentRef: "MAEU123456789",
      documents: docs,
      findings,
      summary,
      status,
      risk,
      thresholds: { weightTolerancePct: 0.5, minConfidence: 0.8 },
    };

    const letter = generateCorrectionLetter(report, byField.grossWeightKg, "bill_of_lading", "en");
    expect(letter.subject).toContain("MAEU123456789");
    expect(letter.body).toContain("12,800 KG");
    expect(letter.body).toContain("12,500 KG");
  });

  it("flags low-confidence values as NEEDS_REVIEW instead of MATCH", async () => {
    const entry = DEMO_SHIPMENT_DOCS[0];
    const bytes = new Uint8Array(readFileSync(resolve(process.cwd(), "public", entry.url.slice(1))));
    const parsed = await parsePdf(bytes);
    const fields = extractWithRules(parsed);
    fields.hsCode.confidence = 0.62;

    const doc: ShipmentDocument = {
      documentType: "commercial_invoice",
      detectedType: "commercial_invoice",
      fileName: entry.fileName,
      fileSize: bytes.length,
      pageCount: 1,
      hasTextLayer: true,
      extractionStatus: "completed",
      method: "gemini",
      model: "gemini-2.0-flash",
      durationMs: 5,
      fields,
    };

    const { findings } = reconcile([doc]);
    const hs = findings.find((f) => f.field === "hsCode")!;
    expect(hs.cells.commercial_invoice.status).toBe("NEEDS_REVIEW");
  });
});
