import { z } from "zod";
import { DOCUMENT_TYPES, type DocumentType, type ExtractedField, type ExtractedFields } from "@/types/audit";
import { normalizeCurrency, normalizeIncoterm, parseNumber } from "@/lib/audit-engine/normalize";

export function emptyField<T>(): ExtractedField<T> {
  return { value: null, rawValue: null, confidence: null, page: null };
}

export function emptyFields(): ExtractedFields {
  return {
    blNumber: emptyField<string>(),
    consignee: emptyField<string>(),
    hsCode: emptyField<string>(),
    grossWeightKg: emptyField<number>(),
    netWeightKg: emptyField<number>(),
    totalPackages: emptyField<number>(),
    declaredValue: emptyField<number>(),
    currency: emptyField<string>(),
    incoterm: emptyField<string>(),
  };
}

const rawFieldSchema = z.object({
  value: z.union([z.string(), z.number(), z.null()]).optional().default(null),
  rawValue: z.string().nullable().optional().default(null),
  confidence: z.number().min(0).max(1).nullable().optional().default(null),
  page: z.number().int().min(1).nullable().optional().default(null),
});

export const rawExtractionSchema = z.object({
  detectedType: z.enum(DOCUMENT_TYPES).nullable().optional().default(null),
  fields: z.object({
    blNumber: rawFieldSchema.optional(),
    consignee: rawFieldSchema.optional(),
    hsCode: rawFieldSchema.optional(),
    grossWeightKg: rawFieldSchema.optional(),
    netWeightKg: rawFieldSchema.optional(),
    totalPackages: rawFieldSchema.optional(),
    declaredValue: rawFieldSchema.optional(),
    currency: rawFieldSchema.optional(),
    incoterm: rawFieldSchema.optional(),
  }),
});

type RawField = z.infer<typeof rawFieldSchema>;

function toStringField(rf: RawField | undefined, pageCount: number, validate?: (s: string) => string | null): ExtractedField<string> {
  if (!rf || (rf.value === null && rf.rawValue === null)) return emptyField();
  const raw = (rf.rawValue ?? String(rf.value ?? "")).trim();
  const valStr = (rf.value !== null ? String(rf.value) : raw).trim();
  if (!valStr) return emptyField();
  const page = rf.page && rf.page <= pageCount ? rf.page : null;
  if (validate) {
    const checked = validate(valStr);
    if (!checked) {
      return { value: null, rawValue: raw || valStr, confidence: rf.confidence, page, issue: "Extracted value failed format validation" };
    }
    return { value: checked, rawValue: raw || valStr, confidence: rf.confidence, page };
  }
  return { value: valStr, rawValue: raw || valStr, confidence: rf.confidence, page };
}

function toNumberField(rf: RawField | undefined, pageCount: number, integerOnly = false): ExtractedField<number> {
  if (!rf || (rf.value === null && rf.rawValue === null)) return emptyField();
  const raw = (rf.rawValue ?? String(rf.value ?? "")).trim();
  const parsed = typeof rf.value === "number" ? parseNumber(rf.value) : parseNumber(rf.value ?? raw);
  const page = rf.page && rf.page <= pageCount ? rf.page : null;
  if (parsed === null || (integerOnly && !Number.isInteger(parsed))) {
    return { value: null, rawValue: raw || null, confidence: rf.confidence, page, issue: "Extracted number could not be validated" };
  }
  return { value: parsed, rawValue: raw || String(parsed), confidence: rf.confidence, page };
}

/** Validates and coerces untrusted LLM JSON into strictly typed ExtractedFields. */
export function parseAndValidateExtraction(
  jsonText: string,
  pageCount: number,
): { detectedType: DocumentType | null; fields: ExtractedFields } {
  const cleaned = jsonText.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const parsed = rawExtractionSchema.parse(JSON.parse(cleaned));
  const f = parsed.fields;

  return {
    detectedType: parsed.detectedType ?? null,
    fields: {
      blNumber: toStringField(f.blNumber, pageCount, (s) => (s.replace(/[^A-Za-z0-9]/g, "").length >= 6 ? s : null)),
      consignee: toStringField(f.consignee, pageCount, (s) => (s.length >= 3 ? s : null)),
      hsCode: toStringField(f.hsCode, pageCount, (s) => (s.replace(/\D/g, "").length >= 6 ? s : null)),
      grossWeightKg: toNumberField(f.grossWeightKg, pageCount),
      netWeightKg: toNumberField(f.netWeightKg, pageCount),
      totalPackages: toNumberField(f.totalPackages, pageCount, true),
      declaredValue: toNumberField(f.declaredValue, pageCount),
      currency: toStringField(f.currency, pageCount, normalizeCurrency),
      incoterm: toStringField(f.incoterm, pageCount, normalizeIncoterm),
    },
  };
}

export const EXTRACTION_SYSTEM_PROMPT = `You are a structured document extraction engine for Indonesian import-export customs documentation.
Extract ONLY values explicitly printed in the document. NEVER invent, infer, calculate, or guess missing fields.
If a field is not present in the document (for example, a Bill of Lading rarely has Net Weight, HS Code, or Declared Value), return null for its value, rawValue, confidence, and page.

Return a single JSON object matching this exact structure:
{
  "detectedType": "commercial_invoice" | "packing_list" | "bill_of_lading" | "draft_pib" | null,
  "fields": {
    "blNumber":      { "value": string | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "consignee":     { "value": string | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "hsCode":        { "value": string | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "grossWeightKg": { "value": number | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "netWeightKg":   { "value": number | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "totalPackages": { "value": integer | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "declaredValue": { "value": number | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "currency":      { "value": string | null, "rawValue": string | null, "confidence": number | null, "page": integer | null },
    "incoterm":      { "value": string | null, "rawValue": string | null, "confidence": number | null, "page": integer | null }
  }
}

Rules:
- "consignee" is the Importer / Sold To / Consignee legal entity name ONLY (exclude street address and NPWP).
- "declaredValue" on Draft PIB should match the transaction value basis (e.g., Nilai FOB when Incoterm is FOB, Nilai CIF when Incoterm is CIF).
- "rawValue" must be the exact verbatim string printed on the document.
- "confidence" must be your honest 0.0-1.0 confidence (use < 0.75 if text is ambiguous or unclear).
- "page" is the 1-indexed page number where the value appears.
- Respond with valid JSON only, no markdown fences or commentary.`;

const fieldJsonSchema = (valueType: "STRING" | "NUMBER" | "INTEGER") => ({
  type: "OBJECT",
  properties: {
    value: { type: valueType, nullable: true },
    rawValue: { type: "STRING", nullable: true },
    confidence: { type: "NUMBER", nullable: true },
    page: { type: "INTEGER", nullable: true },
  },
  required: ["value", "rawValue", "confidence", "page"],
});

export const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    detectedType: {
      type: "STRING",
      enum: [...DOCUMENT_TYPES],
      nullable: true,
    },
    fields: {
      type: "OBJECT",
      properties: {
        blNumber: fieldJsonSchema("STRING"),
        consignee: fieldJsonSchema("STRING"),
        hsCode: fieldJsonSchema("STRING"),
        grossWeightKg: fieldJsonSchema("NUMBER"),
        netWeightKg: fieldJsonSchema("NUMBER"),
        totalPackages: fieldJsonSchema("INTEGER"),
        declaredValue: fieldJsonSchema("NUMBER"),
        currency: fieldJsonSchema("STRING"),
        incoterm: fieldJsonSchema("STRING"),
      },
      required: [
        "blNumber",
        "consignee",
        "hsCode",
        "grossWeightKg",
        "netWeightKg",
        "totalPackages",
        "declaredValue",
        "currency",
        "incoterm",
      ],
    },
  },
  required: ["detectedType", "fields"],
};
