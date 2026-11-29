export const DOCUMENT_TYPES = [
  "commercial_invoice",
  "packing_list",
  "bill_of_lading",
  "draft_pib",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  commercial_invoice: "Commercial Invoice",
  packing_list: "Packing List",
  bill_of_lading: "Bill of Lading",
  draft_pib: "Draft PIB",
};

export const DOCUMENT_SHORT: Record<DocumentType, string> = {
  commercial_invoice: "Invoice",
  packing_list: "Packing List",
  bill_of_lading: "B/L",
  draft_pib: "Draft PIB",
};

/** The seven audited fields. */
export const FIELD_KEYS = [
  "blNumber",
  "consignee",
  "hsCode",
  "grossWeightKg",
  "netWeightKg",
  "totalPackages",
  "declaredValue",
] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

export type ProviderId = "gemini" | "netra" | "rules";

export interface ExtractedField<T> {
  value: T | null;
  rawValue: string | null;
  /** Model-reported confidence 0..1. null when the method does not produce one (rule-based). */
  confidence: number | null;
  page: number | null;
  /** Set when validation or grounding rejected/flagged the value. */
  issue?: string;
}

export interface ExtractedFields {
  blNumber: ExtractedField<string>;
  consignee: ExtractedField<string>;
  hsCode: ExtractedField<string>;
  grossWeightKg: ExtractedField<number>;
  netWeightKg: ExtractedField<number>;
  totalPackages: ExtractedField<number>;
  declaredValue: ExtractedField<number>;
  currency: ExtractedField<string>;
  incoterm: ExtractedField<string>;
}

export interface ShipmentDocument {
  /** Slot the user uploaded the file into. */
  documentType: DocumentType;
  /** Type identified from document content. */
  detectedType: DocumentType | null;
  fileName: string;
  fileSize: number;
  pageCount: number;
  hasTextLayer: boolean;
  extractionStatus: "completed" | "partial" | "failed";
  method: ProviderId;
  model: string | null;
  fallbackReason?: string;
  error?: string;
  durationMs: number;
  fields: ExtractedFields;
}

export type CellStatus =
  | "MATCH"
  | "MINOR"
  | "CRITICAL"
  | "MISSING"
  | "NEEDS_REVIEW"
  | "NOT_APPLICABLE";

export type Severity = Exclude<CellStatus, "NOT_APPLICABLE">;

export interface FindingCell {
  documentType: DocumentType;
  status: CellStatus;
  expected: boolean;
  display: string | null;
  rawValue: string | null;
  normalized: string | number | null;
  confidence: number | null;
  page: number | null;
  deviationPct: number | null;
  note: string | null;
}

export interface AuditFinding {
  id: string;
  field: FieldKey;
  label: string;
  severity: Severity;
  referenceDisplay: string | null;
  referenceSources: DocumentType[];
  referenceBasis: "majority" | "authoritative" | "single" | "none";
  deviatingDocuments: DocumentType[];
  discrepancyPct: number | null;
  explanation: string;
  recommendation: string | null;
  cells: Record<DocumentType, FindingCell>;
}

export type AuditStatus =
  | "ACTION_REQUIRED"
  | "EXTRACTION_INCOMPLETE"
  | "REVIEW_REQUIRED"
  | "READY_FOR_MANUAL_REVIEW";

export interface RiskComponent {
  key: "delay" | "revision" | "administrative";
  label: string;
  amountIdr: number;
  formula: string;
  basis: string[];
}

export interface RiskAssessment {
  status: "estimated" | "none" | "insufficient";
  totalIdr: number;
  components: RiskComponent[];
  message: string;
  assumptionsLabel: string;
}

export interface AuditSummary {
  fieldsChecked: number;
  match: number;
  minor: number;
  critical: number;
  missing: number;
  needsReview: number;
}

export interface FindingResolution {
  resolvedAt: string;
  note: string;
}

export interface AuditReport {
  id: string;
  reference: string;
  createdAt: string;
  durationMs: number;
  engineRequested: ProviderId | "auto";
  shipmentRef: string | null;
  documents: ShipmentDocument[];
  findings: AuditFinding[];
  summary: AuditSummary;
  status: AuditStatus;
  risk: RiskAssessment;
  thresholds: { weightTolerancePct: number; minConfidence: number };
  resolutions?: Record<string, FindingResolution>;
}

export type AnalyzeEvent =
  | { type: "stage"; stage: StageId; status: "active" | "done"; detail?: string }
  | { type: "doc"; documentType: DocumentType; status: "done" | "failed"; method: ProviderId; detail: string }
  | { type: "result"; report: AuditReport }
  | { type: "error"; message: string };

export type StageId = "read" | "identify" | "extract" | "normalize" | "reconcile" | "risk";
