"use client";

import { useState } from "react";
import { FileText, Mail, ExternalLink, Eye, EyeOff } from "lucide-react";
import {
  DOCUMENT_LABELS,
  DOCUMENT_TYPES,
  type AuditFinding,
  type AuditReport,
  type DocumentType,
} from "@/types/audit";
import { FIELD_RULES } from "@/lib/audit-engine/config";
import { getDocumentPreviewUrl } from "@/lib/store/audits";
import { SeverityBadge } from "@/components/ui/SeverityBadge";

interface Props {
  report: AuditReport;
  finding: AuditFinding;
  onOpenLetter: (finding: AuditFinding, targetDoc: DocumentType) => void;
}

export function InspectionPanel({ report, finding, onOpenLetter }: Props) {
  const [previewDoc, setPreviewDoc] = useState<DocumentType | null>(null);
  const rule = FIELD_RULES[finding.field];

  const activeDocRecord = previewDoc
    ? report.documents.find((d) => d.documentType === previewDoc)
    : null;
  const activePreviewUrl =
    previewDoc && activeDocRecord
      ? getDocumentPreviewUrl(report.id, previewDoc, activeDocRecord.fileName)
      : null;
  const activePage = previewDoc ? finding.cells[previewDoc].page ?? 1 : 1;

  return (
    <aside className="rounded-lg border border-[#E2E6E3] bg-white">
      <div className="border-b border-[#E2E6E3] px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14.5px] font-semibold text-[#1E2925]">{finding.label}</h3>
          <SeverityBadge status={finding.severity} />
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#53605B]">{finding.explanation}</p>
      </div>

      <div className="space-y-4 p-4">
        {/* Reference & why it matters */}
        <div className="rounded-md border border-[#E2E6E3] bg-[#F7F8F5] p-3 text-[12px]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium text-[#53605B]">Comparison reference</span>
            <span className="font-mono font-semibold text-[#1E2925]">
              {finding.referenceDisplay ?? "Unavailable"}
            </span>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#66736E]">{rule.why}</p>
        </div>

        {/* Recommendation + Correction Letter CTA */}
        {finding.recommendation && (
          <div className="rounded-md border border-[#D7E6DF] bg-[#F3FAF7] p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#146C4B]">
              Recommended Action
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#1E2925]">{finding.recommendation}</p>
            {finding.deviatingDocuments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {finding.deviatingDocuments.map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    onClick={() => onOpenLetter(finding, dt)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#123B32] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#0D2C25]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Generate Correction Letter ({DOCUMENT_LABELS[dt]})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Source document evidence */}
        <div>
          <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
            Source Evidence by Document
          </div>
          <div className="mt-2 divide-y divide-[#EFF2EF] rounded-md border border-[#E2E6E3]">
            {DOCUMENT_TYPES.map((dt) => {
              const cell = finding.cells[dt];
              const docRec = report.documents.find((d) => d.documentType === dt);
              const url = docRec ? getDocumentPreviewUrl(report.id, dt, docRec.fileName) : null;
              const isOpen = previewDoc === dt;

              return (
                <div key={dt} className="p-3 text-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-medium text-[#1E2925]">
                      <FileText className="h-3.5 w-3.5 text-[#77827C]" />
                      <span>{DOCUMENT_LABELS[dt]}</span>
                    </div>
                    <SeverityBadge status={cell.status} />
                  </div>

                  <div className="mt-1.5 grid grid-cols-1 gap-x-3 gap-y-1 text-[11.5px] sm:grid-cols-2">
                    <div className="min-w-0 break-words">
                      <span className="text-[#77827C]">Raw: </span>
                      <span className="font-mono text-[#1E2925]">{cell.rawValue ?? "—"}</span>
                    </div>
                    <div className="min-w-0 break-words">
                      <span className="text-[#77827C]">Normalized: </span>
                      <span className="font-mono text-[#1E2925]">
                        {cell.normalized !== null ? String(cell.normalized) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#77827C]">Page: </span>
                      <span className="tabular-nums text-[#1E2925]">{cell.page ?? "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#77827C]">Confidence: </span>
                      <span className="tabular-nums text-[#1E2925]">
                        {cell.confidence !== null
                          ? `${Math.round(cell.confidence * 100)}%`
                          : docRec?.method === "rules"
                            ? "Deterministic parser"
                            : "—"}
                      </span>
                    </div>
                  </div>

                  {cell.note && (
                    <p className="mt-1.5 text-[11.5px] text-[#66736E]">{cell.note}</p>
                  )}

                  {url && (
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(isOpen ? null : dt)}
                        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#17845B] hover:underline"
                      >
                        {isOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {isOpen ? "Hide PDF preview" : `Preview PDF (p.${cell.page ?? 1})`}
                      </button>
                      <a
                        href={`${url}#page=${cell.page ?? 1}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11.5px] text-[#53605B] hover:text-[#1E2925] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open file
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Embedded PDF preview */}
        {previewDoc && activePreviewUrl && (
          <div className="overflow-hidden rounded-md border border-[#E2E6E3]">
            <div className="flex items-center justify-between bg-[#F7F8F5] px-3 py-2 text-[11.5px] font-medium text-[#27332F]">
              <span>
                {DOCUMENT_LABELS[previewDoc]} — Page {activePage}
              </span>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="text-[#66736E] hover:text-[#1E2925]"
              >
                Close
              </button>
            </div>
            <iframe
              src={`${activePreviewUrl}#page=${activePage}`}
              title={`${DOCUMENT_LABELS[previewDoc]} PDF Preview`}
              className="h-80 w-full bg-white"
            />
          </div>
        )}
      </div>
    </aside>
  );
}
