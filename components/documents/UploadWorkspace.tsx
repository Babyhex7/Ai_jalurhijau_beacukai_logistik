"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Sparkles, AlertCircle, FileCheck2, Info } from "lucide-react";
import {
  DOCUMENT_TYPES,
  type AnalyzeEvent,
  type DocumentType,
  type ProviderId,
  type StageId,
} from "@/types/audit";
import type { EngineStatusInfo } from "@/lib/ai/providers/types";
import { DEMO_SHIPMENT_DOCS } from "@/lib/demo/manifest";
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
  const [isDemoLoaded, setIsDemoLoaded] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [engineChoice, setEngineChoice] = useState<ProviderId | "auto">("auto");
  const [engineInfo, setEngineInfo] = useState<EngineStatusInfo | null>(null);
  const [stages, setStages] = useState<Record<StageId, StageProgress>>(initialStages);
  const [docProgress, setDocProgress] = useState<Record<DocumentType, DocProgress>>(initialDocs);

  useEffect(() => {
    fetch("/api/system")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: EngineStatusInfo | null) => d && setEngineInfo(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!wantsDemo) return;
    let cancelled = false;
    Promise.all(
      DEMO_SHIPMENT_DOCS.map(async (entry) => {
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
        setIsDemoLoaded(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [wantsDemo]);

  const loadDemoShipment = async () => {
    setLoadingDemo(true);
    setGlobalError(null);
    setSlotErrors(emptyErrors());
    try {
      const loaded = emptyFiles();
      await Promise.all(
        DEMO_SHIPMENT_DOCS.map(async (entry) => {
          const res = await fetch(entry.url);
          if (!res.ok) throw new Error(`Could not load demo PDF: ${entry.fileName}`);
          const blob = await res.blob();
          loaded[entry.documentType] = new File([blob], entry.fileName, { type: "application/pdf" });
        }),
      );
      setFiles(loaded);
      setIsDemoLoaded(true);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Failed to load demo shipment PDFs.");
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
    formData.set("engine", engineChoice);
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
      <div className="flex flex-col gap-4 border-b border-[#DCE6E0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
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

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={loadingDemo || analyzing}
            onClick={loadDemoShipment}
            className="inline-flex items-center gap-2 rounded-lg border border-[#0E322A] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0E322A] transition-colors hover:bg-[#EAF3EE] disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
            {loadingDemo
              ? t("Memuat PDF demo…", "Loading demo PDFs…")
              : t("Muat Pengiriman Demo", "Load Demo Shipment")}
          </button>

          <button
            type="button"
            disabled={!readyToAnalyze}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E322A] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#09241E] disabled:cursor-not-allowed disabled:bg-[#9BA6A0]"
          >
            <span>{analyzing ? t("Menganalisis…", "Analyzing…") : t("Analisis Dokumen", "Analyze Documents")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {globalError && (
        <div className="flex items-start gap-2.5 rounded-md border border-[#E5B4B4] bg-[#FCEEEE] px-4 py-3 text-[13px] text-[#A82727]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{globalError}</span>
        </div>
      )}

      {isDemoLoaded && !analyzing && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#BCE0CF] bg-[#EDF7F2] px-4 py-2.5 text-[12.5px] text-[#146C4B]">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 shrink-0" />
            <span>
              <strong>Synthetic demo shipment loaded</strong> (B/L <code className="font-mono">MAEU123456789</code> · PT Maju Jaya Indonesia). These are real PDF files processed through the full extraction & deterministic audit pipeline.
            </span>
          </div>
        </div>
      )}

      {analyzing ? (
        <ProcessingPanel stages={stages} docs={docProgress} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {DOCUMENT_TYPES.map((slot) => {
              const demoEntry = DEMO_SHIPMENT_DOCS.find((d) => d.documentType === slot);
              const showDemoUrl =
                demoEntry && files[slot]?.name === demoEntry.fileName ? demoEntry.url : undefined;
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
                    setIsDemoLoaded(false);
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

          {/* Engine bar & footer action */}
          <div className="flex flex-col gap-4 rounded-lg border border-[#E2E6E3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3 text-[12.5px]">
              <label htmlFor="engine-select" className="font-medium text-[#27332F]">
                Extraction Engine:
              </label>
              <select
                id="engine-select"
                value={engineChoice}
                onChange={(e) => setEngineChoice(e.target.value as ProviderId | "auto")}
                className="max-w-full rounded-md border border-[#D4DBD6] bg-[#F7F8F5] px-2.5 py-1.5 text-[12.5px] font-medium text-[#1E2925]"
              >
                <option value="auto">
                  Auto ({engineInfo ? engineInfo.activeLabel : "detecting…"})
                </option>
                <option value="gemini" disabled={engineInfo ? !engineInfo.providers.gemini.configured : false}>
                  Cloud AI — Gemini {engineInfo && !engineInfo.providers.gemini.configured ? "(API key not set)" : ""}
                </option>
                <option value="netra" disabled={engineInfo ? !engineInfo.providers.netra.configured : false}>
                  Private Runtime — Netra {engineInfo && !engineInfo.providers.netra.configured ? "(Integration pending)" : ""}
                </option>
                <option value="rules">Deterministic PDF Parser (Offline / Demo Mode)</option>
              </select>
              <span className="text-[12px] text-[#77827C]">
                {uploadedCount}/4 documents ready
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11.5px] text-[#66736E]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#77827C]" />
              <span>Files are processed in memory and not retained on the server.</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
