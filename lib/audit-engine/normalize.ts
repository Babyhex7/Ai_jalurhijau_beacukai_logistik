/**
 * Field normalization. Pure functions — raw values are never mutated,
 * callers keep rawValue alongside the normalized form for auditability.
 */

/** Uppercase, punctuation → space, collapse whitespace. */
export function normalizeText(s: string): string {
  return s
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Legal-form synonyms that denote the SAME entity type. PT and CV are NOT
 * equivalent (different legal entities) so they are deliberately not merged.
 */
const LEGAL_SYNONYMS: Record<string, string> = {
  LIMITED: "LTD",
  COMPANY: "CO",
  CORPORATION: "CORP",
  INCORPORATED: "INC",
  PERSEROAN: "PT",
  TERBATAS: "",
};

export function normalizeCompany(s: string): string {
  return normalizeText(s)
    .split(" ")
    .map((t) => LEGAL_SYNONYMS[t] ?? t)
    .filter(Boolean)
    .join(" ");
}

export function normalizeBl(s: string): string {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function normalizeHs(s: string): string {
  return s.replace(/\D/g, "");
}

/** Parses "12,500.00 KGS", "12.500,00", "12500" → 12500. Returns null if not a finite non-negative number. */
export function parseNumber(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  if (typeof input === "number") return Number.isFinite(input) && input >= 0 ? input : null;
  const m = input.replace(/\s/g, "").match(/\d[\d.,]*/);
  if (!m) return null;
  let s = m[0].replace(/[.,]$/, "");
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot > -1 && lastComma > -1) {
    // Whichever comes last is the decimal separator.
    s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma > -1) {
    // "12,500" (thousands) vs "12,5" (decimal)
    s = /,\d{3}$/.test(s) && s.split(",").length >= 2 ? s.replace(/,/g, "") : s.replace(",", ".");
  } else if (lastDot > -1 && s.split(".").length > 2) {
    s = s.replace(/\./g, ""); // 12.500.000
  } else if (lastDot > -1 && /\.\d{3}$/.test(s) && s.split(".")[0].length <= 3 && s.length > 5) {
    s = s.replace(".", ""); // Indonesian "12.500"
  }
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export const CURRENCIES = ["USD", "IDR", "EUR", "CNY", "RMB", "SGD", "JPY", "AUD", "HKD"] as const;
export function normalizeCurrency(s: string): string | null {
  const t = s.toUpperCase().replace(/[^A-Z$]/g, "");
  if (t === "$" || t === "US$" || t === "USD$") return "USD";
  if (t === "RP") return "IDR";
  if (t === "RMB") return "CNY";
  return (CURRENCIES as readonly string[]).includes(t) ? t : null;
}

export const INCOTERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CNF", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"] as const;
export function normalizeIncoterm(s: string): string | null {
  const m = s.toUpperCase().match(/\b(EXW|FCA|FAS|FOB|CFR|CNF|C&F|CIF|CPT|CIP|DAP|DPU|DDP)\b/);
  if (!m) return null;
  return m[1] === "CNF" || m[1] === "C&F" ? "CFR" : m[1];
}
