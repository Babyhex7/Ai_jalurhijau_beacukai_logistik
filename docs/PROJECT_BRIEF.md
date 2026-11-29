# JalurHijau — Project Brief & Implementation Plan

> **Periksa Sebelum Dikirim. Cegah Sebelum Terlambat.**
> AI-assisted pre-submission audit for Indonesian import documents.
> Target event: *Innovation in AIction — AI Talkshow & Curated Demo Day* (Telkom AI Connect × Netra Runtime × AIClub.id), 8 Des 2026, Jakarta. Submission closes 3 Des 2026 23:59 WIB.

---

## 1. Problem

Before a PPJK files a PIB (Pemberitahuan Impor Barang) in CEISA, an operator cross-checks four documents produced by four different parties:

| Document | Issued by |
|---|---|
| Commercial Invoice | Supplier |
| Packing List | Supplier |
| Bill of Lading | Shipping line / forwarder |
| Draft PIB | PPJK / importer (internal) |

The check is manual: four PDFs, side by side, digit by digit. Typical slips — B/L gross weight differs from the packing list, PIB carries a wrong HS sub-heading, package count typed wrong — are found late (after submission, at a document check or physical inspection), causing revisions, demurrage and potential administrative exposure.

## 2. Product

**JalurHijau is a decision-support tool, not a customs system.** It does not replace CEISA, does not determine customs channels, does not classify HS codes, and never says “approved”.

Core loop: **4 documents in → AI extracts 7 fields → deterministic engine reconciles → risk is explained → correction letter drafted.**

### 2.1 Personas
- **PPJK documentation staff** — needs one workspace to verify all four documents.
- **Import-export staff** — needs to know whether documents are ready to submit.
- **PPJK supervisor** — needs readiness status and critical discrepancies at a glance.

### 2.2 Differentiators (the combination, not global uniqueness)
1. Cross-document reasoning (fields compared across 4 docs, with per-field expected sources).
2. **AI extracts, code decides** — every numeric comparison and severity is deterministic TypeScript, unit-tested.
3. Transparent “Rupiah at Risk” with every assumption visible and editable in code config.
4. Actionable output — correction letter addressed to the party that must fix the document.
5. Provider-agnostic extraction: Gemini (cloud, native PDF) **or Netra Runtime (OpenAI-compatible private inference)** behind one interface.

## 3. Scope (MVP — six features, nothing else)

| # | Feature | Done when |
|---|---|---|
| F1 | 4-slot upload workspace | Drag-drop / browse, PDF + size validation, replace/remove, **Load Demo Shipment** fetches 4 real PDFs and fills the same slots |
| F2 | AI extraction | Per-document structured JSON (value, raw value, page, confidence, method). Missing → `null`, never invented. Low confidence → *Needs Manual Review* |
| F3 | Reconciliation matrix | 7 fields × 4 docs, restrained indicators, click any row → evidence panel with raw/normalized values, page, confidence, PDF preview at page |
| F4 | Severity engine | MATCH / MINOR / CRITICAL / MISSING / NEEDS_REVIEW / N/A, configurable thresholds |
| F5 | Rupiah at Risk | Delay + revision + administrative components, each with formula, assumptions, disclaimer; shows *requires additional information* when not computable |
| F6 | Correction letter | Generated from the actual finding, editable, copy, download .txt, print/PDF, never sent automatically |

Explicitly out of scope: login, chatbot, CEISA integration, HS classification, persistence DB, settings module.

## 4. Architecture

```
Browser (Next.js App Router, React client islands)
  │  multipart: 4 PDFs + engine choice
  ▼
POST /api/audits/analyze  (Node runtime, NDJSON progress stream)
  ├─ validation      : type, size, slot
  ├─ document-parser : unpdf → per-page text layer
  ├─ ExtractionProvider (interface)
  │     ├─ GeminiProvider  — native PDF + responseSchema (cloud)
  │     ├─ NetraProvider   — OpenAI-compatible /chat/completions on text layer (private runtime)
  │     └─ RuleBasedParser — regex over text layer (labelled "not AI", offline fallback)
  ├─ zod validation + normalization (raw value preserved)
  ├─ audit-engine    : per-field comparators → findings → overall status
  └─ risk-engine     : transparent indicative estimate
  ▼
AuditReport JSON → client store (sessionStorage/localStorage) → /audit/[id]
                                         └─ letter generator (pure function, deterministic)
```

Why one route + stream: Vercel functions are stateless; one request carries the 4 files through the whole pipeline and streams *real* stage events (no fake timers). Reports live in the browser (no document retention on server; files never written to disk).

### 4.1 Engine selection
- `EXTRACTION_PROVIDER=auto|gemini|netra|rules` (auto = Gemini if key, else Netra if key, else rules).
- UI shows the real configured state from `GET /api/system`. Netra shows **Connected** only when `NETRA_API_KEY` is set and a call succeeds; otherwise **Integration ready — not configured**.
- If an AI call fails mid-demo, that document falls back to the rule-based parser and is **labelled as such** in the report.

## 5. Reconciliation rules

| Field | Expected in | Reference (tie-break) | Rule |
|---|---|---|---|
| B/L Number | INV, PL, BL, PIB | BL | normalized equal → MATCH; format-only diff → MINOR; else CRITICAL |
| Importer / Consignee | INV, PL, BL, PIB | PIB | legal-form/punctuation/case diff → MINOR; different entity → CRITICAL |
| HS Code | INV, PL, PIB (BL optional) | INV | digits only; any digit diff → CRITICAL; dots/spaces → MINOR |
| Gross Weight | INV, PL, BL, PIB | PL | \|a−ref\|/ref > 0.5% → CRITICAL; >0 → MINOR |
| Net Weight | INV, PL, PIB | PL | same as gross |
| Total Packages | INV, PL, BL, PIB | PL | any diff → CRITICAL |
| Declared Value | INV, PIB | INV | compare only if currency **and** Incoterm match, else NEEDS_REVIEW |

Reference value = majority of present values; if no strict majority, the field's authoritative document. Missing in an expected document → MISSING. Confidence < 0.80 → NEEDS_REVIEW (excluded from reference).

Overall status: any CRITICAL → **ACTION REQUIRED**; any failed document → **EXTRACTION INCOMPLETE**; any MISSING/NEEDS_REVIEW → **REVIEW REQUIRED**; else **READY FOR MANUAL REVIEW**.

## 6. Risk model (indicative, synthetic assumptions, all in `lib/risk-engine/assumptions.ts`)

- **Delay** = max(correction lead-time days of documents needing revision) × daily demurrage+storage per container × containers.
- **Revision** = Σ per-document revision cost (B/L amendment, supplier re-issue handling, PIB re-preparation) — counted once per document.
- **Administrative exposure** = flat indicative amount × declaration-affecting critical findings on the Draft PIB (HS, quantity, value). Real sanctions under UU Kepabeanan depend on duty shortfall and are determined by DJBC — stated in UI.
- No criticals → Rp0 with explanation. Missing inputs → “Financial exposure requires additional information.”

## 7. Demo scenario (synthetic — PT Maju Jaya Indonesia ← Shenzhen Technology Manufacturing Co., Ltd., B/L MAEU123456789)

Planted: B/L gross 12,800 vs 12,500 (CRITICAL, +2.4%), PIB HS 84713090 vs 84713010 (CRITICAL), PIB packages 480 vs 500 (CRITICAL), B/L consignee “PT. MAJU JAYA INDONESIA” (MINOR — proves format differences are not over-flagged). Everything else matches.

## 8. Five-minute demo script

| Time | Beat |
|---|---|
| 0:00–0:40 | Problem: 4 PDFs, 4 parties, manual digit checks |
| 0:40–1:10 | Load Demo Shipment — open one real PDF |
| 1:10–2:00 | Analyze — live stage stream, engine badge (Gemini / Netra) |
| 2:00–3:20 | Matrix: 3 criticals + 1 minor; click row → evidence + PDF page. “The math is code, not the LLM.” |
| 3:20–4:10 | Rupiah at Risk — open the formula, show assumptions |
| 4:10–5:00 | Correction letter to shipping line → copy/print. Close with value prop + Netra private-runtime roadmap |

## 9. Build phases
1. Foundation: Next.js + TS + Tailwind v4, design tokens, app shell.
2. Demo PDFs generated by script (`pdf-lib`) → `public/demo-documents/`.
3. Extraction providers + schema + validation.
4. Audit engine + unit tests (vitest).
5. Workspace, processing stream, dashboard, inspection panel.
6. Risk engine, letter generator.
7. Typecheck, build, browser walkthrough, responsive check.

## 10. Risks & mitigations
- **No API key on demo day** → rule-based parser keeps the pipeline working, clearly labelled.
- **Venue Wi-Fi** → same as above; demo PDFs are local.
- **LLM numeric errors** → LLM only extracts; zod-validated; comparisons deterministic.
- **Over-claiming** → copy reviewed against: no CEISA, no “approved”, no Netra claim unless configured.
