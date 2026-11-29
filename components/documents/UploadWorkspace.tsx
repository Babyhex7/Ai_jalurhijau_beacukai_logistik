"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Sparkles, AlertCircle, FileCheck2, Info } from "lucide-react";
import {
  DOCUMENT_TYPES,
  type AnalyzeEvent,
  type DocumentType,
  type StageId,
} from "@/types/audit";
import {
  ALL_DEMO_DOCS,
  DEMO_SCENARIOS,
  type DemoScenarioId,
} from "@/lib/demo/manifest";
import { registerSessionPdfs, saveAudit } from "@/lib/store/audits";
import { useT } from "@/lib/i18n";
import { DocumentUploadCard } from "./DocumentUploadCard";
import { ProcessingPanel, type DocProgress, type StageProgress } from "./ProcessingPanel";

const emptyFiles = (): Record<DocumentType, File | null> => ({
  commercial_invoice: null,
  packing_list: null,
  bill_of_lading: null,
  draft_pib: null,
});

const emptyErrors = (): Record<DocumentType, string | null> => ({
  commercial_invoice: null,
  packing_list: null,
  bill_of_lading: null,
  draft_pib: null,
});

const initialStages = (): Record<StageId, StageProgress> => ({
  read: { status: "pending" },
  identify: { status: "pending" },
  extract: { status: "pending" },
  normalize: { status: "pending" },
  reconcile: { status: "pending" },
  risk: { status: "pending" },
});

const initialDocs = (): Record<DocumentType, DocProgress> => ({
  commercial_invoice: { status: "pending" },
  packing_list: { status: "pending" },
  bill_of_lading: { status: "pending" },
  draft_pib: { status: "pending" },
});

export function UploadWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useT();
  const wantsDemo = searchParams.get("demo") === "1";
  const [files, setFiles] = useState<Record<DocumentType, File | null>>(emptyFiles);
  const [slotErrors, setSlotErrors] = useState<Record<DocumentType, string | null>>(emptyErrors);
  const [loadedScenario, setLoadedScenario] = useState<DemoScenarioId | null>(null);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [stages, setStages] = useState<Record<StageId, StageProgress>>(initialStages);
  const [docProgress, setDocProgress] = useState<Record<DocumentType, DocProgress>>(initialDocs);

  useEffect(() => {
    if (!wantsDemo) return;
    let cancelled = false;
    const scenario = DEMO_SCENARIOS[0];
    Promise.all(
      scenario.docs.map(async (entry) => {
        const res = await fetch(entry.url);
        if (!res.ok) throw new Error(`Could not load demo PDF: ${entry.fileName}`);
        const blob = await res.blob();
        return [entry.documentType, new File([blob], entry.fileName, { type: "application/pdf" })] as const;
      }),
    )
      .then((pairs) => {
        if (cancelled) return;
        const loaded = emptyFiles();
        for (const [dt, f] of pairs) loaded[dt] = f;
        setFiles(loaded);
        setLoadedScenario(scenario.id);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [wantsDemo]);

  const loadDemoScenario = async (scenarioId: DemoScenarioId = "conflict") => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_SCENARIOS[0];
    setLoadingDemo(true);
    setGlobalError(null);
    setSlotErrors(emptyErrors());
    try {
      const loaded = emptyFiles();
      await Promise.all(
        scenario.docs.map(async (entry) => {
          const res = await fetch(entry.url);
          if (!res.ok) throw new Error(`Could not load sample PDF: ${entry.fileName}`);
          const blob = await res.blob();
          loaded[entry.documentType] = new File([blob], entry.fileName, { type: "application/pdf" });
        }),
      );
      setFiles(loaded);
      setLoadedScenario(scenario.id);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Failed to load sample shipment PDFs.");
    } finally {
      setLoadingDemo(false);
    }
  };

  const uploadedCount = DOCUMENT_TYPES.filter((t) => files[t] !== null).length;
  const readyToAnalyze = uploadedCount === 4 && !analyzing && !loadingDemo;

  const handleAnalyze = async () => {
    if (!readyToAnalyze) return;
    setAnalyzing(true);
    setGlobalError(null);
    setStages(initialStages());
    setDocProgress(initialDocs());

    const formData = new FormData();
    formData.set("engine", "auto");
    for (const slot of DOCUMENT_TYPES) {
      if (files[slot]) formData.set(slot, files[slot]!);
    }

    try {
      const res = await fetch("/api/audits/analyze", { method: "POST", body: formData });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || `Audit request failed (HTTP ${res.status}).`);
      }
      if (!res.body) throw new Error("Server returned an empty response stream.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as AnalyzeEvent;
          if (ev.type === "stage") {
            setStages((prev) => ({
              ...prev,
              [ev.stage]: { status: ev.status, detail: ev.detail ?? prev[ev.stage].detail },
            }));
          } else if (ev.type === "doc") {
            setDocProgress((prev) => ({
              ...prev,
              [ev.documentType]: { status: ev.status, method: ev.method, detail: ev.detail },
            }));
          } else if (ev.type === "result") {
            saveAudit(ev.report);
            const fileMap: Partial<Record<DocumentType, File>> = {};
            for (const dt of DOCUMENT_TYPES) {
              if (files[dt]) fileMap[dt] = files[dt]!;
            }
            registerSessionPdfs(ev.report.id, fileMap);
            router.push(`/audit/${ev.report.id}`);
            return;
          } else if (ev.type === "error") {
            throw new Error(ev.message);
          }
        }
      }
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Failed to complete document analysis.");
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#DCE6E0] pb-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-xl">
          <p className="text-[12px] font-semibold text-[#12805A]">
            {t("Ruang Kerja Audit Pra-Pengajuan", "Pre-Submission Audit Workspace")}
          </p>
          <h1 className="mt-1 text-[22px] font-bold tracking-tight text-[#13221D]">
            {t("Unggah empat dokumen pengiriman", "Upload four shipment documents")}
          </h1>
          <p className="mt-1 text-[13.5px] text-[#4A5F57]">
            {t(
              "Periksa konsistensi Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB sebelum dikirim ke CEISA.",
              "Verify Commercial Invoice, Packing List, Bill of Lading, and Draft PIB before submitting to CEISA.",
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <button
            type="button"
            disabled={loadingDemo || analyzing}
            onClick={() => loadDemoScenario("conflict")}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#0F3D2E] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0F3D2E] transition-colors hover:bg-[#EDF8F2] disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
            {loadingDemo
              ? t("Memuat contoh…", "Loading sample…")
              : t("Muat Contoh Pengiriman", "Load Sample Shipment")}
          </button>

          <button
            type="button"
            disabled={!readyToAnalyze}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F3D2E] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0A2B20] disabled:cursor-not-allowed disabled:bg-[#9BA6A0]"
          >
            <span>{analyzing ? t("Menganalisis…", "Analyzing…") : t("Analisis Dokumen", "Analyze Documents")}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* 3 Sample Scenarios Selector */}
      {!analyzing && (
        <div className="rounded-xl border border-[#DCE6E0] bg-white p-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[12px] font-semibold text-[#4C6158]">
              {t("Pilih skenario contoh siap uji:", "Quick sample scenarios:")}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_SCENARIOS.map((sc) => {
                const active = loadedScenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    disabled={loadingDemo}
                    onClick={() => loadDemoScenario(sc.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                      active
                        ? "border-[#0F3D2E] bg-[#EDF8F2] text-[#0F3D2E]"
                        : "border-[#DCE6E0] bg-[#F7FAF8] text-[#4C6158] hover:border-[#0F3D2E]/50 hover:bg-white"
                    }`}
                  >
                    <span>{t(sc.labelId, sc.labelEn)}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${
                        sc.id === "conflict"
                          ? "bg-[#FCEEEE] text-[#A82727]"
                          : sc.id === "incoterm"
                            ? "bg-[#FDF6E7] text-[#8E560C]"
                            : "bg-[#E2F5EB] text-[#12805A]"
                      }`}
                    >
                      {t(sc.badgeId, sc.badgeEn)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {loadedScenario && (
            <div className="mt-2.5 flex items-center gap-2 border-t border-[#EEF3F0] pt-2.5 text-[12px] text-[#0F3D2E]">
              <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-[#12805A]" />
              <span>
                {t(
                  DEMO_SCENARIOS.find((s) => s.id === loadedScenario)?.summaryId ?? "",
                  DEMO_SCENARIOS.find((s) => s.id === loadedScenario)?.summaryEn ?? "",
                )}
              </span>
            </div>
          )}
        </div>
      )}

      {globalError && (
        <div className="flex items-start gap-2.5 rounded-md border border-[#E5B4B4] bg-[#FCEEEE] px-4 py-3 text-[13px] text-[#A82727]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{globalError}</span>
        </div>
      )}

      {analyzing ? (
        <ProcessingPanel stages={stages} docs={docProgress} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {DOCUMENT_TYPES.map((slot) => {
              const demoEntry = ALL_DEMO_DOCS.find(
                (d) => d.documentType === slot && d.fileName === files[slot]?.name,
              );
              const showDemoUrl = demoEntry?.url;
              return (
                <DocumentUploadCard
                  key={slot}
                  slot={slot}
                  file={files[slot]}
                  demoUrl={showDemoUrl}
                  error={slotErrors[slot]}
                  disabled={analyzing}
                  onSelect={(s, f) => {
                    setFiles((prev) => ({ ...prev, [s]: f }));
                    setLoadedScenario(null);
                  }}
                  onRemove={(s) => {
                    setFiles((prev) => ({ ...prev, [s]: null }));
                    setSlotErrors((prev) => ({ ...prev, [s]: null }));
                  }}
                  onError={(s, msg) => setSlotErrors((prev) => ({ ...prev, [s]: msg }))}
                />
              );
            })}
          </div>

          {/* Clean readiness & privacy bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#DCE6E0] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 text-[12.5px]">
              <span
                className={`h-2 w-2 rounded-full ${
                  uploadedCount === 4 ? "bg-[#10B981]" : "bg-[#C2D4CA]"
                }`}
              />
              <span className="font-semibold text-[#10211B]">
                {uploadedCount}/4 {t("dokumen siap diaudit", "documents ready")}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[12px] text-[#6D7F78]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#12805A]" />
              <span>
                {t(
                  "Dokumen diproses aman di memori dan tidak disimpan permanen di server.",
                  "Files are processed securely in memory and not retained on the server.",
                )}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
