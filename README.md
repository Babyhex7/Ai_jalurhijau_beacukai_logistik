# JalurHijau

**Periksa Sebelum Dikirim. Cegah Sebelum Terlambat.**

AI-powered pre-submission document auditing platform for Indonesian importers and PPJK teams. Verifies consistency across **Commercial Invoice**, **Packing List**, **Bill of Lading**, and **Draft PIB** before submission.

> **Scope notice:** JalurHijau is a decision-support and document quality assurance assistant. It does not replace CEISA, does not classify HS Codes, and does not determine customs clearance channels.

## Core Capabilities

1. **Four-Document Upload Workspace** — Drag-and-drop PDF upload with client + server (`%PDF-`) validation and one-click **Load Demo Shipment** (loads 4 real synthetic PDFs through the full pipeline).
2. **Provider-Agnostic Document Extraction** — `DocumentExtractionProvider` supports:
   - **Cloud AI (Gemini)** — native PDF + JSON `responseSchema` (`GEMINI_API_KEY`)
   - **Private Runtime (Netra Runtime)** — OpenAI-compatible `/v1/chat/completions` (`NETRA_API_KEY`, `NETRA_BASE_URL`, `NETRA_MODEL`)
   - **Deterministic PDF Parser** — offline demo fallback over the PDF text layer (explicitly labelled as non-AI whenever used)
3. **Deterministic Reconciliation Engine** — Pure TypeScript rules comparing 7 critical fields (B/L Number, Importer/Consignee, HS Code, Gross Weight, Net Weight, Total Packages, Declared Value + Currency & Incoterm) with configurable tolerances (`AUDIT_CONFIG`).
4. **Cross-Document Matrix & Evidence Inspection** — Filterable matrix with raw/normalized values, page numbers, confidence, and embedded PDF preview.
5. **Rupiah at Risk** — Transparent indicative exposure model (Delay + Document Revision + Administrative Exposure) with explicit synthetic assumptions and disclaimers.
6. **Letter of Correction Generator** — Editable EN / Bahasa Indonesia correction drafts with Copy, Download `.txt`, and Print / Save as PDF. Never sent automatically.

## Quick Start

```bash
npm install
cp .env.example .env.local   # Optional: add GEMINI_API_KEY or NETRA_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), click **Start New Audit** → **Load Demo Shipment** → **Analyze Documents**.

## Scripts

```bash
npm run dev        # Start local dev server
npm run test       # Run Vitest unit & end-to-end demo PDF pipeline tests
npm run build      # Production build + TypeScript check
npm run demo:pdfs  # Regenerate the 4 synthetic demo PDFs in public/demo-documents/
```

## Documentation

- [Project Brief & Architecture](docs/PROJECT_BRIEF.md)
- [Innovation in AIction Submission Draft](docs/SUBMISSION_INNOVATION_IN_AICTION.md)
