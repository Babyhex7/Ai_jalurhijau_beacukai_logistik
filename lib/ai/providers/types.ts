import type { DocumentType, ExtractedFields, ProviderId } from "@/types/audit";
import type { ParsedPdf } from "@/lib/document-parser/pdf";

export interface ExtractionInput {
  bytes: Uint8Array;
  fileName: string;
  slotType: DocumentType;
  parsed: ParsedPdf;
}

export interface ExtractionOutput {
  detectedType: DocumentType | null;
  fields: ExtractedFields;
  method: ProviderId;
  model: string | null;
}

export interface DocumentExtractionProvider {
  readonly id: ProviderId;
  readonly label: string;
  isConfigured(): boolean;
  extract(input: ExtractionInput): Promise<ExtractionOutput>;
}

export interface EngineStatusInfo {
  activeProvider: ProviderId;
  activeLabel: string;
  providers: {
    gemini: { configured: boolean; model: string; status: string };
    netra: { configured: boolean; baseUrl: string; model: string; status: string };
    rules: { configured: true; status: string };
  };
  version: string;
}
