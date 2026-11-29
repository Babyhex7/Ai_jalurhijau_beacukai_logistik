"use client";

import { Mail, ChevronRight, CheckCircle2 } from "lucide-react";
import {
  DOCUMENT_SHORT,
  DOCUMENT_TYPES,
  type AuditFinding,
  type CellStatus,
  type DocumentType,
  type FindingResolution,
  type Severity,
} from "@/types/audit";
import { useT } from "@/lib/i18n";
import { SeverityBadge } from "@/components/ui/SeverityBadge";

export type SeverityFilter = "ALL" | "CRITICAL" | "MINOR" | "MATCH" | "REVIEW";

interface Props {
  findings: AuditFinding[];
  resolutions?: Record<string, FindingResolution>;
  selectedField: string;
  filter: SeverityFilter;
  onFilterChange: (f: SeverityFilter) => void;
  onSelect: (finding: AuditFinding) => void;
  onOpenLetter: (finding: AuditFinding, targetDoc: DocumentType) => void;
}

function cellClass(status: CellStatus): string {
  switch (status) {
    case "CRITICAL":
      return "bg-[#FCEEEE]/75 text-[#A82727] font-semibold border-l-2 border-l-[#D94B4B]";
    case "MINOR":
      return "bg-[#FDF6E7]/75 text-[#8E560C] border-l-2 border-l-[#D99A28]";
    case "NEEDS_REVIEW":
      return "bg-[#FEF5E7]/60 text-[#8E560C]";
    case "MISSING":
      return "text-[#9AA49E] italic";
    case "NOT_APPLICABLE":
      return "text-[#B5BEB8]";
    default:
      return "text-[#10211B]";
  }
}

export function ReconciliationMatrix({
  findings,
  resolutions,
  selectedField,
  filter,
  onFilterChange,
  onSelect,
  onOpenLetter,
}: Props) {
  const { t, fieldLabel } = useT();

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
    { id: "ALL", label: `${t("Semua", "All")} (${counts.ALL})` },
    { id: "CRITICAL", label: `${t("Kritis", "Critical")} (${counts.CRITICAL})` },
    { id: "MINOR", label: `Minor (${counts.MINOR})` },
    { id: "MATCH", label: `${t("Cocok", "Match")} (${counts.MATCH})` },
    ...(counts.REVIEW > 0
      ? [{ id: "REVIEW" as const, label: `${t("Tinjau", "Review")} (${counts.REVIEW})` }]
      : []),
  ];

  return (
    <div className="rounded-xl border border-[#DCE6E0] bg-white">
      <div className="flex flex-col gap-3 border-b border-[#DCE6E0] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-[#10211B]">
            {t("Matriks Rekonsiliasi Lintas Dokumen", "Cross-Document Reconciliation Matrix")}
          </h2>
          <p className="text-[12px] text-[#6D7F78]">
            {t(
              "Perbandingan deterministik di 4 dokumen. Klik baris mana saja untuk inspeksi bukti.",
              "Deterministic comparison across all four documents. Click any row to inspect source evidence.",
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F5F8F6] p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                filter === tab.id
                  ? "bg-white text-[#0F3D2E] shadow-xs"
                  : "text-[#52665E] hover:text-[#10211B]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-b border-[#EEF3F0] bg-[#F5F8F6]/70 px-4 py-1.5 text-[11px] text-[#6D7F78] sm:hidden">
        {t("Geser tabel ke samping untuk membandingkan 4 dokumen.", "Swipe table horizontally to compare all 4 documents.")}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#DCE6E0] bg-[#F5F8F6] text-[11.5px] font-semibold text-[#4C6158]">
              <th className="px-4 py-2.5">{t("Bidang", "Field")}</th>
              {DOCUMENT_TYPES.map((dt) => (
                <th key={dt} className="px-3 py-2.5">
                  {DOCUMENT_SHORT[dt]}
                </th>
              ))}
              <th className="px-3 py-2.5">Status</th>
              <th className="w-24 px-3 py-2.5 text-right">{t("Aksi", "Action")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF3F0]">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[13px] text-[#6D7F78]">
                  {t("Tidak ada bidang pada filter ini.", "No fields match the selected severity filter.")}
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
                      isSelected ? "bg-[#EDF8F2]" : "hover:bg-[#F5F8F6]"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-[#10211B]">
                      <div className="flex items-center gap-1.5">
                        <span>{fieldLabel(finding.field)}</span>
                        {isSelected && <ChevronRight className="h-3.5 w-3.5 text-[#10B981]" />}
                      </div>
                    </td>

                    {DOCUMENT_TYPES.map((dt) => {
                      const cell = finding.cells[dt];
                      return (
                        <td key={dt} className={`px-3 py-3 align-top ${cellClass(cell.status)}`}>
                          <div
                            className={`${isNumericField ? "font-mono tabular-nums text-[12.5px]" : "text-[12.5px]"} leading-snug`}
                          >
                            {cell.status === "NOT_APPLICABLE"
                              ? "—"
                              : cell.status === "MISSING"
                                ? t("Kosong", "Missing")
                                : cell.display ?? t("Perlu Tinjauan", "Needs Manual Review")}
                          </div>
                          {cell.status === "CRITICAL" && cell.deviationPct !== null && (
                            <div className="mt-0.5 font-mono text-[10.5px] font-medium text-[#B42D2D]">
                              {cell.deviationPct.toFixed(2)}% {t("selisih", "diff")}
                            </div>
                          )}
                          {cell.status === "NEEDS_REVIEW" && (
                            <div className="mt-0.5 text-[10.5px] font-medium text-[#8E560C]">
                              {t("Perlu Tinjauan Manual", "Needs Manual Review")}
                            </div>
                          )}
                        </td>
                      );
                    })}

                    <td className="px-3 py-3 align-top">
                      {resolutions?.[finding.field] ? (
                        <span className="inline-flex items-center gap-1 rounded bg-[#EDF8F2] px-2 py-0.5 text-[11.5px] font-semibold text-[#12805A]">
                          <CheckCircle2 className="h-3 w-3" />
                          {t("Terverifikasi", "Verified")}
                        </span>
                      ) : (
                        <SeverityBadge status={finding.severity} />
                      )}
                    </td>

                    <td className="px-3 py-3 text-right align-top">
                      {primaryDeviating ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenLetter(finding, primaryDeviating);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-[#0F3D2E] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-white"
                        >
                          <Mail className="h-3 w-3" />
                          {t("Surat", "Letter")}
                        </button>
                      ) : (
                        <span className="text-[11.5px] text-[#6D7F78]">{t("Periksa", "Inspect")}</span>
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
