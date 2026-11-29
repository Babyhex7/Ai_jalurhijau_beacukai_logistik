import { FIELD_KEYS, type DocumentType, type ProviderId, type ShipmentDocument } from "@/types/audit";
import type { ParsedPdf } from "@/lib/document-parser/pdf";
import { GeminiProvider } from "./providers/gemini";
import { NetraProvider } from "./providers/netra";
import { detectDocumentType, extractWithRules } from "./providers/rules";
import type { DocumentExtractionProvider, EngineStatusInfo, ExtractionInput, ExtractionOutput } from "./providers/types";
import { emptyFields } from "./schema";

class RulesProvider implements DocumentExtractionProvider {
  readonly id = "rules" as const;
  readonly label = "Deterministic Parser — Demo Mode (No AI Key)";

  isConfigured(): boolean {
    return true;
  }

  async extract(input: ExtractionInput): Promise<ExtractionOutput> {
    return {
      detectedType: detectDocumentType(input.parsed),
      fields: extractWithRules(input.parsed),
      method: "rules",
      model: null,
    };
  }
}

const gemini = new GeminiProvider();
const netra = new NetraProvider();
const rules = new RulesProvider();

export function resolveProvider(requested: ProviderId | "auto" = "auto"): DocumentExtractionProvider {
  const envDefault = (process.env.EXTRACTION_PROVIDER?.trim() || "auto") as ProviderId | "auto";
  const target = requested === "auto" ? envDefault : requested;

  if (target === "gemini" && gemini.isConfigured()) return gemini;
  if (target === "netra" && netra.isConfigured()) return netra;
  if (target === "rules") return rules;

  // Auto priority: Gemini → Netra → deterministic parser fallback
  if (gemini.isConfigured()) return gemini;
  if (netra.isConfigured()) return netra;
  return rules;
}

export function getEngineStatus(): EngineStatusInfo {
  const active = resolveProvider("auto");
  const activeLabel =
    active.id === "gemini"
      ? "Cloud AI — Gemini Active"
      : active.id === "netra"
        ? "Private Runtime — Netra Connected"
        : "Deterministic Parser — Demo Mode";

  return {
    activeProvider: active.id,
    activeLabel,
    providers: {
      gemini: {
        configured: gemini.isConfigured(),
        model: gemini.model,
        status: gemini.isConfigured() ? "Connected (GEMINI_API_KEY configured)" : "Not configured — set GEMINI_API_KEY",
      },
      netra: {
        configured: netra.isConfigured(),
        baseUrl: netra.baseUrl,
        model: netra.model,
        status: netra.isConfigured() ? "Connected (NETRA_API_KEY configured)" : "Private Runtime Ready — Integration Pending",
      },
      rules: {
        configured: true,
        status: "Always available (offline deterministic PDF text-layer parser, not AI)",
      },
    },
    version: "0.1.0-mvp",
  };
}

/**
 * Extracts one document using the resolved provider.
 * If an AI provider fails (network/quota/invalid JSON), falls back to the
 * deterministic PDF text-layer parser and explicitly labels fallbackReason.
 */
export async function extractDocument(params: {
  bytes: Uint8Array;
  fileName: string;
  fileSize: number;
  slotType: DocumentType;
  parsed: ParsedPdf;
  requestedProvider?: ProviderId | "auto";
}): Promise<ShipmentDocument> {
  const started = Date.now();
  const provider = resolveProvider(params.requestedProvider ?? "auto");
  const input: ExtractionInput = {
    bytes: params.bytes,
    fileName: params.fileName,
    slotType: params.slotType,
    parsed: params.parsed,
  };

  let output: ExtractionOutput;
  let fallbackReason: string | undefined;

  if (params.requestedProvider === "netra" && !netra.isConfigured()) {
    fallbackReason = "Netra Runtime API key not configured; fell back to deterministic parser";
    output = await rules.extract(input);
  } else if (params.requestedProvider === "gemini" && !gemini.isConfigured()) {
    fallbackReason = "Gemini API key not configured; fell back to deterministic parser";
    output = await rules.extract(input);
  } else {
    try {
      output = await provider.extract(input);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Provider extraction failed";
      if (provider.id !== "rules" && params.parsed.hasTextLayer) {
        fallbackReason = `${provider.label} unavailable (${msg}); fell back to deterministic parser`;
        output = await rules.extract(input);
      } else {
        return {
          documentType: params.slotType,
          detectedType: detectDocumentType(params.parsed),
          fileName: params.fileName,
          fileSize: params.fileSize,
          pageCount: params.parsed.pageCount,
          hasTextLayer: params.parsed.hasTextLayer,
          extractionStatus: "failed",
          method: provider.id,
          model: null,
          error: msg,
          durationMs: Date.now() - started,
          fields: emptyFields(),
        };
      }
    }
  }

  const populatedCount = FIELD_KEYS.filter((k) => output.fields[k].value !== null).length;
  const extractionStatus =
    populatedCount === 0 ? "failed" : populatedCount < 3 ? "partial" : "completed";

  return {
    documentType: params.slotType,
    detectedType: output.detectedType ?? detectDocumentType(params.parsed),
    fileName: params.fileName,
    fileSize: params.fileSize,
    pageCount: params.parsed.pageCount,
    hasTextLayer: params.parsed.hasTextLayer,
    extractionStatus,
    method: output.method,
    model: output.model,
    fallbackReason,
    error: populatedCount === 0 ? "No readable fields could be extracted from this PDF" : undefined,
    durationMs: Date.now() - started,
    fields: output.fields,
  };
}
