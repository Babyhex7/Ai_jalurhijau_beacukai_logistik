import type { DocumentType, FieldKey } from "@/types/audit";

/**
 * Audit rules configuration. All thresholds live here so they can be tuned
 * (or later loaded per-tenant) without touching comparison logic.
 */
export const AUDIT_CONFIG = {
  /** Weight difference above this percentage of the reference value is CRITICAL. */
  weightTolerancePct: 0.5,
  /** Model-reported confidence below this sends the cell to NEEDS_REVIEW. */
  minConfidence: 0.8,
  /** Absolute tolerance for declared value comparison (rounding). */
  valueToleranceAbs: 0.01,
} as const;

export type FieldKind = "bl" | "company" | "hs" | "weight" | "count" | "value";

export interface FieldRule {
  label: string;
  kind: FieldKind;
  unit?: string;
  /** Documents expected to carry this field. Absence there → MISSING. */
  expectedIn: DocumentType[];
  /** Tie-break source when there is no strict majority. */
  authoritative: DocumentType;
  why: string;
}

export const FIELD_RULES: Record<FieldKey, FieldRule> = {
  blNumber: {
    label: "B/L Number",
    kind: "bl",
    expectedIn: ["commercial_invoice", "packing_list", "bill_of_lading", "draft_pib"],
    authoritative: "bill_of_lading",
    why: "The B/L number links the declaration to the transport document. A different reference points to a different shipment.",
  },
  consignee: {
    label: "Importer / Consignee",
    kind: "company",
    expectedIn: ["commercial_invoice", "packing_list", "bill_of_lading", "draft_pib"],
    authoritative: "draft_pib",
    why: "The importer of record must be the same legal entity across all documents.",
  },
  hsCode: {
    label: "HS Code",
    kind: "hs",
    expectedIn: ["commercial_invoice", "packing_list", "draft_pib"],
    authoritative: "commercial_invoice",
    why: "HS digits determine tariff and import requirements. JalurHijau does not classify goods; it flags disagreement between documents.",
  },
  grossWeightKg: {
    label: "Gross Weight",
    kind: "weight",
    unit: "KG",
    expectedIn: ["commercial_invoice", "packing_list", "bill_of_lading", "draft_pib"],
    authoritative: "packing_list",
    why: "Gross weight is cross-checked against the manifest and B/L during clearance.",
  },
  netWeightKg: {
    label: "Net Weight",
    kind: "weight",
    unit: "KG",
    expectedIn: ["commercial_invoice", "packing_list", "draft_pib"],
    authoritative: "packing_list",
    why: "Net weight is used for quantity-based checks on the declaration.",
  },
  totalPackages: {
    label: "Total Packages",
    kind: "count",
    unit: "PKGS",
    expectedIn: ["commercial_invoice", "packing_list", "bill_of_lading", "draft_pib"],
    authoritative: "packing_list",
    why: "Package count on the PIB must match the manifest and B/L; differences are a common trigger for physical inspection.",
  },
  declaredValue: {
    label: "Declared Value",
    kind: "value",
    expectedIn: ["commercial_invoice", "draft_pib"],
    authoritative: "commercial_invoice",
    why: "Transaction value is the basis for customs value. Values are only compared on the same currency and Incoterm.",
  },
};

/** Who must correct a document when it deviates. */
export const DOCUMENT_ISSUER: Record<DocumentType, { en: string; id: string; external: boolean }> = {
  commercial_invoice: { en: "Supplier — Export Documentation Team", id: "Supplier — Tim Dokumen Ekspor", external: true },
  packing_list: { en: "Supplier — Export Documentation Team", id: "Supplier — Tim Dokumen Ekspor", external: true },
  bill_of_lading: { en: "Shipping Line / Freight Forwarder — Documentation Team", id: "Pelayaran / Freight Forwarder — Tim Dokumen", external: true },
  draft_pib: { en: "Internal PPJK Documentation Team", id: "Tim Dokumen PPJK (Internal)", external: false },
};
