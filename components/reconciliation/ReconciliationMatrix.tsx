"use client";

import { Mail, ChevronRight } from "lucide-react";
import {
  DOCUMENT_SHORT,
  DOCUMENT_TYPES,
  type AuditFinding,
  type CellStatus,
  type DocumentType,
  type Severity,
} from "@/types/audit";
import { SeverityBadge } from "@/components/ui/SeverityBadge";

export type SeverityFilter = "ALL" | "CRITICAL" | "MINOR" | "MATCH" | "REVIEW";

interface Props {
  findings: AuditFinding[];
  selectedField: string;
  filter: SeverityFilter;
  onFilterChange: (f: SeverityFilter) => void;
  onSelect: (finding: AuditFinding) => void;
  onOpenLetter: (finding: AuditFinding, targetDoc: DocumentType) => void;
}

function cellClass(status: CellStatus): string {
  switch (status) {
    case "CRITICAL":
      return "bg-[#FCEEEE]/70 text-[#A82727] font-semibold border-l-2 border-l-[#D94B4B]";
    case "MINOR":
      return "bg-[#FDF6E7]/70 text-[#8E560C] border-l-2 border-l-[#D99A28]";
    case "NEEDS_REVIEW":
      return "bg-[#FEF5E7]/60 text-[#8E560C]";
    case "MISSING":
      return "text-[#9AA49E] italic";
    case "NOT_APPLICABLE":
      return "text-[#B5BEB8]";
    default:
      return "text-[#1E2925]";
  }
}

export function ReconciliationMatrix({
  findings,
  selectedField,
  filter,
  onFilterChange,
  onSelect,
  onOpenLetter,
}: Props) {
  const counts = {
    ALL: findings.length,
    CRITICAL: findings.filter((f) => f.severity === "CRITICAL").length,
    MINOR: findings.filter((f) => f.severity === "MINOR").length,
    MATCH: findings.filter((f) => f.severity === "MATCH").length,
    REVIEW: findings.filter((f) => f.severity === "MISSING" || f.severity === "NEEDS_REVIEW").length,
  };

  const visible = findings.filter((f) => {
    if (filter === "ALL") return true;
    if (filter === "REVIEW") return f.severity === "MISSING" || f.severity === "NEEDS_REVIEW";
    return f.severity === (filter as Severity);
  });

  const tabs: Array<{ id: SeverityFilter; label: string }> = [
    { id: "ALL", label: `All (${counts.ALL})` },
    { id: "CRITICAL", label: `Critical (${counts.CRITICAL})` },
    { id: "MINOR", label: `Minor (${counts.MINOR})` },
    { id: "MATCH", label: `Match (${counts.MATCH})` },
    ...(counts.REVIEW > 0 ? [{ id: "REVIEW" as const, label: `Needs Review (${counts.REVIEW})` }] : []),
  ];

  return (
    <div className="rounded-lg border border-[#E2E6E3] bg-white">
      <div className="flex flex-col gap-3 border-b border-[#E2E6E3] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-[#1E2925]">Cross-Document Reconciliation Matrix</h2>
          <p className="text-[12px] text-[#66736E]">
            Deterministic comparison across all four documents. Click any row to inspect source evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#F7F8F5] p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onFilterChange(t.id)}
              className={`rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${
                filter === t.id
                  ? "bg-white text-[#123B32] shadow-xs"
                  : "text-[#66736E] hover:text-[#1E2925]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-b border-[#EFF2EF] bg-[#F7F8F5]/60 px-4 py-1.5 text-[11px] text-[#77827C] sm:hidden">
        Swipe table horizontally to compare all 4 documents.
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E2E6E3] bg-[#F7F8F5] text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
              <th className="px-4 py-2.5">Field</th>
              {DOCUMENT_TYPES.map((dt) => (
                <th key={dt} className="px-3 py-2.5">
                  {DOCUMENT_SHORT[dt]}
                </th>
              ))}
              <th className="px-3 py-2.5">Status</th>
              <th className="w-24 px-3 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF2EF]">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[13px] text-[#77827C]">
                  No fields match the selected severity filter.
                </td>
              </tr>
            ) : (
              visible.map((finding) => {
                const isSelected = finding.field === selectedField;
                const primaryDeviating = finding.deviatingDocuments[0];
                const isNumericField =
                  finding.field === "grossWeightKg" ||
                  finding.field === "netWeightKg" ||
                  finding.field === "totalPackages" ||
                  finding.field === "declaredValue" ||
                  finding.field === "hsCode" ||
                  finding.field === "blNumber";

                return (
                  <tr
                    key={finding.field}
                    onClick={() => onSelect(finding)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-[#EDF7F2]/60" : "hover:bg-[#F7F8F5]"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-[#1E2925]">
                      <div className="flex items-center gap-1.5">
                        <span>{finding.label}</span>
                        {isSelected && <ChevronRight className="h-3.5 w-3.5 text-[#17845B]" />}
                      </div>
                    </td>

                    {DOCUMENT_TYPES.map((dt) => {
                      const cell = finding.cells[dt];
                      return (
                        <td
                          key={dt}
                          className={`px-3 py-3 align-top ${cellClass(cell.status)}`}
                        >
                          <div className={`${isNumericField ? "font-mono tabular-nums text-[12.5px]" : "text-[12.5px]"} leading-snug`}>
                            {cell.status === "NOT_APPLICABLE"
                              ? "—"
                              : cell.status === "MISSING"
                                ? "Missing"
                                : cell.display ?? "Needs Manual Review"}
                          </div>
                          {cell.status === "CRITICAL" && cell.deviationPct !== null && (
                            <div className="mt-0.5 font-mono text-[10.5px] font-medium text-[#B42D2D]">
                              {cell.deviationPct.toFixed(2)}% diff
                            </div>
                          )}
                          {cell.status === "NEEDS_REVIEW" && (
                            <div className="mt-0.5 text-[10.5px] font-medium text-[#8E560C]">
                              Needs Manual Review
                            </div>
                          )}
                        </td>
                      );
                    })}

                    <td className="px-3 py-3 align-top">
                      <SeverityBadge status={finding.severity} />
                    </td>

                    <td className="px-3 py-3 text-right align-top">
                      {primaryDeviating ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenLetter(finding, primaryDeviating);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-[#123B32] bg-white px-2 py-1 text-[11.5px] font-medium text-[#123B32] hover:bg-[#123B32] hover:text-white"
                        >
                          <Mail className="h-3 w-3" />
                          Letter
                        </button>
                      ) : (
                        <span className="text-[11.5px] text-[#77827C]">Inspect</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
