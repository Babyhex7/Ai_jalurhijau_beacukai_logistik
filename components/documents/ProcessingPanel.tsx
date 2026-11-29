"use client";

import { CheckCircle2, Loader2, Circle, AlertCircle } from "lucide-react";
import { DOCUMENT_LABELS, DOCUMENT_TYPES, type DocumentType, type ProviderId, type StageId } from "@/types/audit";

const STAGES: Array<{ id: StageId; label: string }> = [
  { id: "read", label: "Reading PDF documents" },
  { id: "identify", label: "Identifying document types" },
  { id: "extract", label: "Extracting structured shipment fields" },
  { id: "normalize", label: "Normalizing units, codes, and party names" },
  { id: "reconcile", label: "Running deterministic cross-document rules" },
  { id: "risk", label: "Calculating indicative financial exposure" },
];

export interface StageProgress {
  status: "pending" | "active" | "done";
  detail?: string;
}

export interface DocProgress {
  status: "pending" | "done" | "failed";
  method?: ProviderId;
  detail?: string;
}

interface Props {
  stages: Record<StageId, StageProgress>;
  docs: Record<DocumentType, DocProgress>;
}

export function ProcessingPanel({ stages, docs }: Props) {
  return (
    <div className="rounded-lg border border-[#E2E6E3] bg-white p-6">
      <div className="flex items-center gap-2.5">
        <Loader2 className="h-4.5 w-4.5 animate-spin text-[#17845B]" />
        <h2 className="text-[16px] font-semibold text-[#1E2925]">Auditing shipment documents</h2>
      </div>
      <p className="mt-1 text-[13px] text-[#53605B]">
        Live progress from the extraction and deterministic reconciliation pipeline.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ol className="space-y-3">
          {STAGES.map((stage) => {
            const st = stages[stage.id];
            return (
              <li key={stage.id} className="flex items-start gap-3">
                {st.status === "done" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16865B]" />
                ) : st.status === "active" ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#123B32]" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#CDD4CF]" />
                )}
                <div className="min-w-0">
                  <div
                    className={`text-[13.5px] font-medium ${
                      st.status === "pending" ? "text-[#77827C]" : "text-[#1E2925]"
                    }`}
                  >
                    {stage.label}
                  </div>
                  {st.detail && <div className="mt-0.5 text-[12px] text-[#66736E]">{st.detail}</div>}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="rounded-md border border-[#E2E6E3] bg-[#F7F8F5] p-4">
          <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
            Per-document extraction
          </div>
          <ul className="mt-3 space-y-2.5">
            {DOCUMENT_TYPES.map((dt) => {
              const dp = docs[dt];
              return (
                <li
                  key={dt}
                  className="flex flex-col gap-1 rounded border border-[#E2E6E3] bg-white px-3 py-2 text-[12.5px] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <span className="font-medium text-[#1E2925]">{DOCUMENT_LABELS[dt]}</span>
                  <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-[#66736E]">
                    {dp.status === "done" && (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16865B]" />
                        <span className="truncate font-mono text-[11.5px]">{dp.detail}</span>
                      </>
                    )}
                    {dp.status === "failed" && (
                      <>
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#CF3E3E]" />
                        <span className="truncate text-[#B42D2D]">{dp.detail}</span>
                      </>
                    )}
                    {dp.status === "pending" && <span>Waiting…</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
