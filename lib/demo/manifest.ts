import type { DocumentType } from "@/types/audit";

export interface DemoDocumentEntry {
  documentType: DocumentType;
  fileName: string;
  url: string;
  description: string;
}

export const DEMO_SHIPMENT_DOCS: DemoDocumentEntry[] = [
  {
    documentType: "commercial_invoice",
    fileName: "commercial-invoice-INV-2026-001.pdf",
    url: "/demo-documents/commercial-invoice-INV-2026-001.pdf",
    description: "INV-2026-001 · USD 45,000 FOB · HS 8471.30.10 · 500 CTNS · 12,500 KG",
  },
  {
    documentType: "packing_list",
    fileName: "packing-list-PL-2026-001.pdf",
    url: "/demo-documents/packing-list-PL-2026-001.pdf",
    description: "PL-2026-001 · 500 CTNS · Net 11,800 KG · Gross 12,500 KG",
  },
  {
    documentType: "bill_of_lading",
    fileName: "bill-of-lading-MAEU123456789.pdf",
    url: "/demo-documents/bill-of-lading-MAEU123456789.pdf",
    description: "B/L MAEU123456789 · 500 CTNS · Gross 12,800 KG (planted +300 KG)",
  },
  {
    documentType: "draft_pib",
    fileName: "draft-pib-MAEU123456789.pdf",
    url: "/demo-documents/draft-pib-MAEU123456789.pdf",
    description: "Draft BC 2.0 · HS 8471.30.90 & 480 CTNS (planted discrepancies)",
  },
];
