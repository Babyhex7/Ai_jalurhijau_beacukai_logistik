import type { DocumentType } from "@/types/audit";

export interface DemoDocumentEntry {
  documentType: DocumentType;
  fileName: string;
  url: string;
  description: string;
}

export type DemoScenarioId = "conflict" | "incoterm" | "clean";

export interface DemoScenario {
  id: DemoScenarioId;
  labelId: string;
  labelEn: string;
  badgeId: string;
  badgeEn: string;
  summaryId: string;
  summaryEn: string;
  docs: DemoDocumentEntry[];
}

const BASE_INVOICE: DemoDocumentEntry = {
  documentType: "commercial_invoice",
  fileName: "commercial-invoice-INV-2026-001.pdf",
  url: "/demo-documents/commercial-invoice-INV-2026-001.pdf",
  description: "INV-2026-001 · USD 45,000 FOB · HS 8471.30.10 · 500 CTNS · 12,500 KG",
};

const BASE_PACKING: DemoDocumentEntry = {
  documentType: "packing_list",
  fileName: "packing-list-PL-2026-001.pdf",
  url: "/demo-documents/packing-list-PL-2026-001.pdf",
  description: "PL-2026-001 · 500 CTNS · Net 11,800 KG · Gross 12,500 KG",
};

export const DEMO_SHIPMENT_DOCS: DemoDocumentEntry[] = [
  BASE_INVOICE,
  BASE_PACKING,
  {
    documentType: "bill_of_lading",
    fileName: "bill-of-lading-MAEU123456789.pdf",
    url: "/demo-documents/bill-of-lading-MAEU123456789.pdf",
    description: "B/L MAEU123456789 · 500 CTNS · Gross 12,800 KG",
  },
  {
    documentType: "draft_pib",
    fileName: "draft-pib-MAEU123456789.pdf",
    url: "/demo-documents/draft-pib-MAEU123456789.pdf",
    description: "Draft BC 2.0 · HS 8471.30.90 & 480 CTNS",
  },
];

const CLEAN_BL: DemoDocumentEntry = {
  documentType: "bill_of_lading",
  fileName: "clean-bill-of-lading-MAEU123456789.pdf",
  url: "/demo-documents/clean-bill-of-lading-MAEU123456789.pdf",
  description: "B/L MAEU123456789 · 500 CTNS · Gross 12,500 KG",
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "conflict",
    labelId: "Konflik Berat & PIB",
    labelEn: "Weight & PIB Conflicts",
    badgeId: "3 Kritis",
    badgeEn: "3 Critical",
    summaryId: "Selisih berat kotor B/L (+2,4%), HS Code PIB, dan jumlah karton PIB.",
    summaryEn: "B/L gross weight (+2.4%), Draft PIB HS Code, and package count conflicts.",
    docs: DEMO_SHIPMENT_DOCS,
  },
  {
    id: "incoterm",
    labelId: "Beda Basis Nilai (FOB vs CIF)",
    labelEn: "Incoterm Mismatch (FOB vs CIF)",
    badgeId: "Perlu Tinjauan",
    badgeEn: "Needs Review",
    summaryId: "Invoice memakai FOB USD 45.000, Draft PIB memakai CIF USD 46.350 — tidak dibandingkan paksa.",
    summaryEn: "Invoice declares FOB USD 45,000 while Draft PIB declares CIF USD 46,350 — safely flagged for review.",
    docs: [
      BASE_INVOICE,
      BASE_PACKING,
      CLEAN_BL,
      {
        documentType: "draft_pib",
        fileName: "incoterm-draft-pib-MAEU123456789.pdf",
        url: "/demo-documents/incoterm-draft-pib-MAEU123456789.pdf",
        description: "Draft BC 2.0 · CIF USD 46,350",
      },
    ],
  },
  {
    id: "clean",
    labelId: "Dokumen Konsisten",
    labelEn: "Consistent Shipment",
    badgeId: "Siap Tinjau",
    badgeEn: "Ready",
    summaryId: "Seluruh 7 bidang cocok di semua 4 dokumen — status siap tinjau manual, Rp0 eksposur.",
    summaryEn: "All 7 fields match across all 4 documents — Ready for Manual Review, Rp0 exposure.",
    docs: [
      BASE_INVOICE,
      BASE_PACKING,
      CLEAN_BL,
      {
        documentType: "draft_pib",
        fileName: "clean-draft-pib-MAEU123456789.pdf",
        url: "/demo-documents/clean-draft-pib-MAEU123456789.pdf",
        description: "Draft BC 2.0 · Semua bidang konsisten",
      },
    ],
  },
];

export const ALL_DEMO_DOCS: DemoDocumentEntry[] = DEMO_SCENARIOS.flatMap((s) => s.docs);
