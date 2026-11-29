"use client";

import { CheckCircle2, Loader2, Circle, AlertCircle } from "lucide-react";
import { DOCUMENT_LABELS, DOCUMENT_TYPES, type DocumentType, type ProviderId, type StageId } from "@/types/audit";
import { useT } from "@/lib/i18n";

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
  const { t } = useT();

  const stageList: Array<{ id: StageId; label: string }> = [
    { id: "read", label: t("Membaca file PDF", "Reading PDF documents") },
    { id: "identify", label: t("Mengidentifikasi jenis dokumen", "Identifying document types") },
    { id: "extract", label: t("Mengekstrak field terstruktur", "Extracting structured shipment fields") },
    { id: "normalize", label: t("Menormalisasi satuan, kode & nama pihak", "Normalizing units, codes, and party names") },
    { id: "reconcile", label: t("Menjalankan aturan audit deterministik", "Running deterministic cross-document rules") },
    { id: "risk", label: t("Menghitung estimasi eksposur finansial", "Calculating indicative financial exposure") },
  ];

  return (
    <div className="rounded-xl border border-[#DCE6E0] bg-white p-6">
      <div className="flex items-center gap-2.5">
        <Loader2 className="h-4.5 w-4.5 animate-spin text-[#10B981]" />
        <h2 className="text-[16px] font-semibold text-[#10211B]">
          {t("Mengaudit dokumen pengiriman", "Auditing shipment documents")}
        </h2>
      </div>
      <p className="mt-1 text-[13px] text-[#4C6158]">
        {t(
          "Progres real-time dari pipeline ekstraksi AI dan rekonsiliasi deterministik.",
          "Live progress from the extraction and deterministic reconciliation pipeline.",
        )}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ol className="space-y-3">
          {stageList.map((stage) => {
            const st = stages[stage.id];
            return (
              <li key={stage.id} className="flex items-start gap-3">
                {st.status === "done" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12805A]" />
                ) : st.status === "active" ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#0F3D2E]" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2D4CA]" />
                )}
                <div className="min-w-0">
                  <div
                    className={`text-[13.5px] font-medium ${
                      st.status === "pending" ? "text-[#6D7F78]" : "text-[#10211B]"
                    }`}
                  >
                    {stage.label}
                  </div>
                  {st.detail && <div className="mt-0.5 text-[12px] text-[#52665E]">{st.detail}</div>}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="rounded-lg border border-[#DCE6E0] bg-[#F5F8F6] p-4">
          <div className="text-[12px] font-semibold text-[#4C6158]">
            {t("Ekstraksi per Dokumen", "Per-Document Extraction")}
          </div>
          <ul className="mt-3 space-y-2.5">
            {DOCUMENT_TYPES.map((dt) => {
              const dp = docs[dt];
              return (
                <li
                  key={dt}
                  className="flex flex-col gap-1 rounded-md border border-[#DCE6E0] bg-white px-3 py-2 text-[12.5px] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <span className="font-medium text-[#10211B]">{DOCUMENT_LABELS[dt]}</span>
                  <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-[#52665E]">
                    {dp.status === "done" && (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#12805A]" />
                        <span className="text-[12px] font-medium text-[#12805A]">
                          {t("Selesai", "Completed")}
                        </span>
                      </>
                    )}
                    {dp.status === "failed" && (
                      <>
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#CF3E3E]" />
                        <span className="truncate text-[#B42D2D]">{dp.detail}</span>
                      </>
                    )}
                    {dp.status === "pending" && <span>{t("Menunggu…", "Waiting…")}</span>}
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
