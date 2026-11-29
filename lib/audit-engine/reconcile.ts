import {
  DOCUMENT_SHORT,
  DOCUMENT_TYPES,
  FIELD_KEYS,
  type AuditFinding,
  type AuditStatus,
  type AuditSummary,
  type CellStatus,
  type DocumentType,
  type FieldKey,
  type FindingCell,
  type Severity,
  type ShipmentDocument,
} from "@/types/audit";
import { AUDIT_CONFIG, DOCUMENT_ISSUER, FIELD_RULES, type FieldRule } from "./config";
import { normalizeBl, normalizeCompany, normalizeHs, normalizeText } from "./normalize";

/**
 * Deterministic cross-document reconciliation. No LLM involvement:
 * every status here is reproducible from the extracted values + AUDIT_CONFIG.
 */

const RANK: Record<CellStatus, number> = {
  NOT_APPLICABLE: 0,
  MATCH: 1,
  MINOR: 2,
  MISSING: 3,
  NEEDS_REVIEW: 4,
  CRITICAL: 5,
};

type Config = typeof AUDIT_CONFIG;

interface Candidate {
  doc: DocumentType;
  key: string;
  num: number | null;
  raw: string;
  currency?: string | null;
  incoterm?: string | null;
}

const fmtNum = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: 2 });

function display(rule: FieldRule, value: string | number, currency?: string | null, incoterm?: string | null): string {
  switch (rule.kind) {
    case "weight":
      return `${fmtNum(value as number)} KG`;
    case "count":
      return `${fmtNum(value as number)} PKGS`;
    case "value":
      return `${currency ?? "?"} ${fmtNum(value as number, 2)}${incoterm ? ` (${incoterm})` : ""}`;
    default:
      return String(value);
  }
}

const docList = (docs: DocumentType[]) => docs.map((d) => DOCUMENT_SHORT[d]).join(", ");

function keyFor(rule: FieldRule, value: string | number): string {
  switch (rule.kind) {
    case "bl":
      return normalizeBl(String(value));
    case "company":
      return normalizeCompany(String(value));
    case "hs":
      return normalizeHs(String(value));
    default:
      return String(value);
  }
}

/** Compare a trusted candidate against the reference. */
function compare(
  rule: FieldRule,
  c: Candidate,
  ref: Candidate,
  cfg: Config,
): { status: CellStatus; deviationPct: number | null; note: string | null } {
  if (c.doc === ref.doc) return { status: "MATCH", deviationPct: null, note: null };
  switch (rule.kind) {
    case "bl":
    case "hs": {
      if (c.key !== ref.key) return { status: "CRITICAL", deviationPct: null, note: `Differs from reference ${ref.raw}` };
      const same = c.raw.trim().toUpperCase() === ref.raw.trim().toUpperCase();
      return same
        ? { status: "MATCH", deviationPct: null, note: null }
        : { status: "MINOR", deviationPct: null, note: `Formatting only: "${c.raw}" vs "${ref.raw}"` };
    }
    case "company": {
      const exact = c.raw.trim().replace(/\s+/g, " ") === ref.raw.trim().replace(/\s+/g, " ");
      if (exact) return { status: "MATCH", deviationPct: null, note: null };
      if (normalizeText(c.raw) === normalizeText(ref.raw))
        return { status: "MINOR", deviationPct: null, note: `Punctuation/casing only: "${c.raw}" vs "${ref.raw}"` };
      if (c.key === ref.key)
        return { status: "MINOR", deviationPct: null, note: `Legal-form abbreviation only: "${c.raw}" vs "${ref.raw}"` };
      return { status: "CRITICAL", deviationPct: null, note: `Different party name: "${c.raw}" vs "${ref.raw}"` };
    }
    case "weight": {
      const a = c.num!, r = ref.num!;
      if (a === r) return { status: "MATCH", deviationPct: 0, note: null };
      const pct = r === 0 ? 100 : (Math.abs(a - r) / r) * 100;
      const signed = r === 0 ? 100 : ((a - r) / r) * 100;
      const sign = signed > 0 ? "+" : "−";
      return pct > cfg.weightTolerancePct
        ? { status: "CRITICAL", deviationPct: pct, note: `${sign}${pct.toFixed(2)}% vs reference (tolerance ${cfg.weightTolerancePct}%)` }
        : { status: "MINOR", deviationPct: pct, note: `${sign}${pct.toFixed(2)}% — within ${cfg.weightTolerancePct}% tolerance` };
    }
    case "count": {
      const a = c.num!, r = ref.num!;
      if (a === r) return { status: "MATCH", deviationPct: 0, note: null };
      const diff = a - r;
      return {
        status: "CRITICAL",
        deviationPct: r === 0 ? 100 : (Math.abs(diff) / r) * 100,
        note: `${diff > 0 ? "+" : "−"}${Math.abs(diff)} packages vs reference`,
      };
    }
    case "value": {
      if (c.currency !== ref.currency || c.incoterm !== ref.incoterm)
        return {
          status: "NEEDS_REVIEW",
          deviationPct: null,
          note: `Valuation basis differs (${c.currency} ${c.incoterm} vs ${ref.currency} ${ref.incoterm}) — not compared`,
        };
      const a = c.num!, r = ref.num!;
      if (Math.abs(a - r) <= cfg.valueToleranceAbs) return { status: "MATCH", deviationPct: 0, note: null };
      const pct = r === 0 ? 100 : (Math.abs(a - r) / r) * 100;
      return { status: "CRITICAL", deviationPct: pct, note: `${a > r ? "+" : "−"}${pct.toFixed(2)}% vs reference value` };
    }
  }
}

export function reconcileField(field: FieldKey, docs: ShipmentDocument[], cfg: Config = AUDIT_CONFIG): AuditFinding {
  const rule = FIELD_RULES[field];
  const byType = new Map(docs.map((d) => [d.documentType, d]));
  const cells = {} as Record<DocumentType, FindingCell>;
  const trusted: Candidate[] = [];

  for (const dt of DOCUMENT_TYPES) {
    const expected = rule.expectedIn.includes(dt);
    const doc = byType.get(dt);
    const ef = doc?.fields[field];
    const base: FindingCell = {
      documentType: dt,
      status: "NOT_APPLICABLE",
      expected,
      display: null,
      rawValue: ef?.rawValue ?? null,
      normalized: null,
      confidence: ef?.confidence ?? null,
      page: ef?.page ?? null,
      deviationPct: null,
      note: null,
    };
    cells[dt] = base;

    if (!doc || doc.extractionStatus === "failed") {
      base.status = "NEEDS_REVIEW";
      base.note = doc ? `Extraction failed: ${doc.error ?? "unknown error"}` : "Document not provided";
      continue;
    }
    if (!ef || ef.value === null) {
      if (ef?.issue) {
        base.status = "NEEDS_REVIEW";
        base.note = ef.issue;
      } else {
        base.status = expected ? "MISSING" : "NOT_APPLICABLE";
        base.note = expected ? "Expected in this document but not found" : null;
      }
      continue;
    }

    const value = ef.value;
    const currency = field === "declaredValue" ? doc.fields.currency.value : undefined;
    const incoterm = field === "declaredValue" ? doc.fields.incoterm.value : undefined;
    base.display = display(rule, value, currency, incoterm);
    base.normalized = typeof value === "number" ? value : keyFor(rule, value);

    if (ef.issue) {
      base.status = "NEEDS_REVIEW";
      base.note = ef.issue;
      continue;
    }
    if (ef.confidence !== null && ef.confidence < cfg.minConfidence) {
      base.status = "NEEDS_REVIEW";
      base.note = `Low extraction confidence (${Math.round(ef.confidence * 100)}% < ${Math.round(cfg.minConfidence * 100)}%)`;
      continue;
    }
    if (rule.kind === "value" && (!currency || !incoterm)) {
      base.status = "NEEDS_REVIEW";
      base.note = `Valuation basis incomplete (currency: ${currency ?? "not found"}, Incoterm: ${incoterm ?? "not found"})`;
      continue;
    }
    trusted.push({
      doc: dt,
      key: keyFor(rule, value),
      num: typeof value === "number" ? value : null,
      raw: ef.rawValue ?? String(value),
      currency,
      incoterm,
    });
  }

  // Reference selection: strict majority → authoritative document → first available.
  let ref: Candidate | undefined;
  let basis: AuditFinding["referenceBasis"] = "none";
  if (trusted.length === 1) {
    ref = trusted[0];
    basis = "single";
  } else if (trusted.length > 1) {
    const counts = new Map<string, number>();
    for (const c of trusted) counts.set(c.key, (counts.get(c.key) ?? 0) + 1);
    const [topKey, topCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topCount > trusted.length / 2) {
      ref = trusted.find((c) => c.doc === rule.authoritative && c.key === topKey) ?? trusted.find((c) => c.key === topKey);
      basis = "majority";
    } else {
      ref = trusted.find((c) => c.doc === rule.authoritative) ?? trusted[0];
      basis = trusted.some((c) => c.doc === rule.authoritative) ? "authoritative" : "none";
    }
  }

  const referenceSources: DocumentType[] = [];
  if (ref) {
    for (const c of trusted) {
      const r = compare(rule, c, ref, cfg);
      const cell = cells[c.doc];
      cell.status = r.status;
      cell.deviationPct = r.deviationPct;
      cell.note = r.note;
      if (r.status === "MATCH" || r.status === "MINOR") referenceSources.push(c.doc);
    }
  }

  const statuses = DOCUMENT_TYPES.map((d) => cells[d].status);
  const worst = statuses.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), "NOT_APPLICABLE" as CellStatus);
  const severity: Severity = worst === "NOT_APPLICABLE" ? "MISSING" : worst;

  const of = (s: CellStatus) => DOCUMENT_TYPES.filter((d) => cells[d].status === s);
  const critical = of("CRITICAL");
  const deviations = critical.map((d) => cells[d].deviationPct).filter((x): x is number => x !== null);
  const refDisplay = ref ? cells[ref.doc].display : null;

  const parts: string[] = [];
  if (critical.length && ref) {
    for (const d of critical) {
      parts.push(
        `${DOCUMENT_SHORT[d]} shows ${cells[d].display} while ${docList(referenceSources)} ${referenceSources.length > 1 ? "show" : "shows"} ${refDisplay}${cells[d].note && rule.kind !== "company" ? ` (${cells[d].note})` : ""}.`,
      );
    }
    if (basis === "authoritative") parts.push(`No majority value; ${DOCUMENT_SHORT[rule.authoritative]} used as reference source.`);
    if (basis === "none") parts.push("No majority value and the reference document is unavailable — reference chosen by document order; verify manually.");
  } else if (severity === "MATCH" || severity === "MINOR") {
    parts.push(`Consistent across ${docList(referenceSources)}.`);
  }
  const minor = of("MINOR");
  if (minor.length) parts.push(`Minor: ${minor.map((d) => `${DOCUMENT_SHORT[d]} — ${cells[d].note}`).join("; ")}.`);
  const missing = of("MISSING");
  if (missing.length) parts.push(`Not found in ${docList(missing)}, where it is expected.`);
  const review = of("NEEDS_REVIEW");
  if (review.length) parts.push(`Needs manual review: ${review.map((d) => `${DOCUMENT_SHORT[d]} — ${cells[d].note}`).join("; ")}.`);
  if (trusted.length === 1 && !critical.length) parts.push("Only one document provides a usable value, so it cannot be cross-verified.");

  let recommendation: string | null = null;
  if (critical.length && ref) {
    recommendation = critical
      .map((d) =>
        DOCUMENT_ISSUER[d].external
          ? `Request ${DOCUMENT_ISSUER[d].en.split(" — ")[0].toLowerCase()} to review ${rule.label.toLowerCase()} on the ${DOCUMENT_SHORT[d]} (currently ${cells[d].display}; ${docList(referenceSources)}: ${refDisplay}).`
          : `Correct ${rule.label.toLowerCase()} on the Draft PIB from ${cells[d].display} to the value supported by ${docList(referenceSources)} (${refDisplay}) before submission, after confirming against the source documents.`,
      )
      .join(" ");
  } else if (severity === "MISSING" || severity === "NEEDS_REVIEW") {
    recommendation = "Open the source document and confirm the value manually before relying on this field.";
  }

  return {
    id: field,
    field,
    label: rule.label,
    severity,
    referenceDisplay: refDisplay,
    referenceSources,
    referenceBasis: basis,
    deviatingDocuments: critical,
    discrepancyPct: deviations.length ? Math.max(...deviations) : null,
    explanation: parts.join(" "),
    recommendation,
    cells,
  };
}

export function reconcile(docs: ShipmentDocument[], cfg: Config = AUDIT_CONFIG) {
  const findings = FIELD_KEYS.map((f) => reconcileField(f, docs, cfg));
  const count = (s: Severity) => findings.filter((f) => f.severity === s).length;
  const summary: AuditSummary = {
    fieldsChecked: findings.length,
    match: count("MATCH"),
    minor: count("MINOR"),
    critical: count("CRITICAL"),
    missing: count("MISSING"),
    needsReview: count("NEEDS_REVIEW"),
  };
  let status: AuditStatus = "READY_FOR_MANUAL_REVIEW";
  if (summary.critical) status = "ACTION_REQUIRED";
  else if (docs.length < DOCUMENT_TYPES.length || docs.some((d) => d.extractionStatus === "failed")) status = "EXTRACTION_INCOMPLETE";
  else if (summary.missing || summary.needsReview) status = "REVIEW_REQUIRED";
  return { findings, summary, status };
}
