import { DOCUMENT_LABELS, DOCUMENT_TYPES, type AuditFinding, type AuditStatus, type DocumentType, type RiskAssessment } from "@/types/audit";
import { RISK_ASSUMPTIONS, type RiskAssumptions } from "./assumptions";

export const idr = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

/** Transparent, deterministic indicative exposure estimate. */
export function assessRisk(findings: AuditFinding[], status: AuditStatus, a: RiskAssumptions = RISK_ASSUMPTIONS): RiskAssessment {
  const critical = findings.filter((f) => f.severity === "CRITICAL");
  const base = { assumptionsLabel: a.label };

  if (status === "EXTRACTION_INCOMPLETE" && !critical.length) {
    return { ...base, status: "insufficient", totalIdr: 0, components: [], message: "Financial exposure requires additional information: one or more documents could not be extracted." };
  }
  if (!critical.length) {
    return { ...base, status: "none", totalIdr: 0, components: [], message: "No critical discrepancies — no exposure attributed. Minor or review items should still be checked manually." };
  }
  if (critical.some((f) => f.deviatingDocuments.length === 0)) {
    return { ...base, status: "insufficient", totalIdr: 0, components: [], message: "Financial exposure requires additional information: a critical finding has no verifiable reference value." };
  }

  const docsToFix = DOCUMENT_TYPES.filter((d) => critical.some((f) => f.deviatingDocuments.includes(d)));
  const lead = Math.max(...docsToFix.map((d) => a.correctionLeadDays[d]));
  const leadDoc = docsToFix.find((d) => a.correctionLeadDays[d] === lead) as DocumentType;
  const delay = lead * a.dailyPortCostIdr * a.containers;

  const revision = docsToFix.reduce((s, d) => s + a.revisionCostIdr[d], 0);

  const pibFindings = critical.filter((f) => f.deviatingDocuments.includes("draft_pib"));
  const admin = pibFindings.length * a.adminExposurePerDeclarationFindingIdr;

  const components: RiskImpl[] = [
    {
      key: "delay",
      label: "Estimated delay cost",
      amountIdr: delay,
      formula: `${lead} day(s) × ${idr(a.dailyPortCostIdr)} × ${a.containers} container`,
      basis: [
        `Longest correction lead time among documents to fix: ${DOCUMENT_LABELS[leadDoc]} (${lead} working day(s))`,
        `Demurrage + storage per ${a.containerType} container per day: ${idr(a.dailyPortCostIdr)}`,
      ],
    },
    {
      key: "revision",
      label: "Document revision cost",
      amountIdr: revision,
      formula: docsToFix.map((d) => `${DOCUMENT_LABELS[d]} ${idr(a.revisionCostIdr[d])}`).join(" + "),
      basis: ["Counted once per document that must be re-issued, regardless of how many fields it affects"],
    },
    {
      key: "administrative",
      label: "Administrative exposure",
      amountIdr: admin,
      formula: pibFindings.length
        ? `${pibFindings.length} declaration finding(s) × ${idr(a.adminExposurePerDeclarationFindingIdr)}`
        : "No critical finding on the Draft PIB itself",
      basis: [
        pibFindings.length ? `Declaration fields affected: ${pibFindings.map((f) => f.label).join(", ")}` : "Discrepancies are in supporting documents only",
        "Flat indicative figure. Actual sanctions depend on any duty shortfall and are determined by DJBC, not by this tool",
      ],
    },
  ];

  return {
    ...base,
    status: "estimated",
    totalIdr: delay + revision + admin,
    components,
    message: "Indicative estimate based on the assumptions shown. Not an official customs penalty calculation.",
  };
}

type RiskImpl = RiskAssessment["components"][number];
