import type { DocumentType, ExtractedField, ExtractedFields } from "@/types/audit";
import type { ParsedPdf } from "@/lib/document-parser/pdf";
import { normalizeCurrency, normalizeIncoterm, parseNumber } from "@/lib/audit-engine/normalize";
import { emptyFields } from "../schema";

/**
 * Rule-based parser over the PDF text layer. NOT AI — deterministic label
 * matching used as an offline fallback and labelled as such in the UI.
 * Confidence is null because pattern matching has no calibrated probability.
 */

type Hit = { raw: string; page: number };
type Validator = (s: string) => string | null; // returns the matched raw value or null

const segs = (line: string) => line.split(/\s{2,}/).map((s) => s.trim()).filter(Boolean);

function find(pages: string[][], labels: RegExp[], validate: Validator): Hit | null {
  for (const label of labels) {
    const re = new RegExp(`^(?:${label.source})\\b[\\s:.#-]*(.*)$`, "i");
    // Pass 1: value on the same line (same segment remainder or next segment).
    for (let p = 0; p < pages.length; p++) {
      for (const line of pages[p]) {
        const s = segs(line);
        for (let i = 0; i < s.length; i++) {
          const m = s[i].match(re);
          if (!m) continue;
          const v = validate(m[1]) ?? (s[i + 1] ? validate(s[i + 1]) : null);
          if (v) return { raw: v, page: p + 1 };
        }
      }
    }
    // Pass 2: label is a box heading, value in the same column on the next lines.
    for (let p = 0; p < pages.length; p++) {
      const lines = pages[p];
      for (let l = 0; l < lines.length; l++) {
        const s = segs(lines[l]);
        const idx = s.findIndex((x) => re.test(x) && !validate(x.replace(new RegExp(label.source, "i"), "")));
        if (idx < 0) continue;
        for (let k = 1; k <= 3 && l + k < lines.length; k++) {
          const next = segs(lines[l + k]);
          const v = validate(next[idx] ?? "") ?? (idx > 0 ? null : validate(next.join("  ")));
          if (v) return { raw: v, page: p + 1 };
        }
      }
    }
  }
  return null;
}

const matchRe = (re: RegExp): Validator => (s) => s.match(re)?.[0]?.trim() ?? null;
const company: Validator = (s) => {
  const v = s.replace(/^[:\s]+/, "").trim();
  return /\b(PT|CV|TBK|LTD|LIMITED|CO|INC|CORP|GMBH|LLC)\b/i.test(v) && !/NOTIFY|SAME AS/i.test(v) ? v : null;
};
const quantity: Validator = (s) => (/\d/.test(s) && parseNumber(s) !== null ? s.replace(/^[:\s]+/, "").trim() : null);

const field = <T>(hit: Hit | null, value: (raw: string) => T | null): ExtractedField<T> => {
  if (!hit) return { value: null, rawValue: null, confidence: null, page: null };
  const v = value(hit.raw);
  return v === null
    ? { value: null, rawValue: hit.raw, confidence: null, page: hit.page, issue: "Found a label but could not parse the value" }
    : { value: v, rawValue: hit.raw, confidence: null, page: hit.page };
};

const TITLES: Array<[DocumentType, RegExp]> = [
  ["draft_pib", /PEMBERITAHUAN IMPOR BARANG|\bBC ?2\.0\b|\bPIB\b/i],
  ["bill_of_lading", /BILL OF LADING|SEA ?WAYBILL/i],
  ["packing_list", /PACKING LIST/i],
  ["commercial_invoice", /COMMERCIAL INVOICE|\bINVOICE\b/i],
];

/** Earliest title on the first page wins (later pages often reference other documents). */
export function detectDocumentType(parsed: ParsedPdf): DocumentType | null {
  const lines = parsed.pages[0] ?? [];
  for (let i = 0; i < Math.min(lines.length, 12); i++) {
    const hits = TITLES.map(([t, re]) => [t, lines[i].search(re)] as const).filter(([, pos]) => pos >= 0);
    if (hits.length) return hits.sort((a, b) => a[1] - b[1])[0][0];
  }
  return null;
}

export function extractWithRules(parsed: ParsedPdf): ExtractedFields {
  const P = parsed.pages;
  if (!parsed.hasTextLayer) return emptyFields();

  const bl = find(P, [/Nomor B\/L/, /B\/L No/, /Bill of Lading No/, /B\/L Number/, /B\/L/], matchRe(/\b[A-Z]{4}\s?\d{8,12}\b/));
  const party = find(P, [/Nama Importir/, /Importer/, /Importir/, /Consignee/, /Sold To/], company);
  const hs = find(P, [/HS Code/, /Pos Tarif\/HS/, /Pos Tarif/, /HS/], matchRe(/\b\d{4}(?:[.\s]?\d{2}){1,3}\b/));
  const gross = find(P, [/Total Gross Weight/, /Berat Kotor(?: \(kg\))?/, /Gross Weight/, /G\.?W\.?/], quantity);
  const net = find(P, [/Total Net Weight/, /Berat Bersih(?: \(kg\))?/, /Net Weight/, /N\.?W\.?/], quantity);
  const pkgs = find(P, [/Total Number of Packages/, /Total Packages/, /Jumlah dan Jenis Kemasan/, /Jumlah Kemasan/, /No\. of Pkgs/], quantity);
  const value = find(P, [/Total Amount(?: \([^)]*\))?/, /Total Value/, /Invoice Total/, /Nilai FOB/, /Harga Penyerahan/, /Nilai Invoice/], quantity);
  const cur = find(P, [/Valuta/, /Currency/], matchRe(/\b(USD|IDR|EUR|CNY|RMB|SGD|JPY|AUD|HKD)\b/));
  const inco = find(P, [/Cara Penyerahan(?: \(Incoterm\))?/, /Terms of Delivery/, /Delivery Terms/, /Incoterms?/, /Price Terms/], matchRe(/\b(EXW|FCA|FAS|FOB|CFR|CNF|CIF|CPT|CIP|DAP|DPU|DDP)\b/));

  // Currency / Incoterm frequently sit inside the value line or its label ("Total Amount (FOB Shenzhen): USD 45,000.00").
  const valueLine = value ? P[value.page - 1].find((l) => l.includes(value.raw)) ?? value.raw : "";
  const curHit = cur ?? (value && normalizeCurrency(valueLine.match(/\b(USD|IDR|EUR|CNY|RMB|SGD|JPY|AUD|HKD)\b/)?.[0] ?? "") ? { raw: valueLine.match(/\b(USD|IDR|EUR|CNY|RMB|SGD|JPY|AUD|HKD)\b/)![0], page: value.page } : null);
  const incoHit = inco ?? (value && normalizeIncoterm(valueLine) ? { raw: normalizeIncoterm(valueLine)!, page: value.page } : null);

  const int = (raw: string) => {
    const n = parseNumber(raw);
    return n !== null && Number.isInteger(n) ? n : null;
  };

  return {
    blNumber: field(bl, (r) => r.replace(/\s/g, "")),
    consignee: field(party, (r) => r),
    hsCode: field(hs, (r) => (r.replace(/\D/g, "").length >= 6 ? r : null)),
    grossWeightKg: field(gross, parseNumber),
    netWeightKg: field(net, parseNumber),
    totalPackages: field(pkgs, int),
    declaredValue: field(value, parseNumber),
    currency: field(curHit, normalizeCurrency),
    incoterm: field(incoHit, normalizeIncoterm),
  };
}
