"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Plus, AlertTriangle, ShieldCheck } from "lucide-react";
import type { AuditFinding, AuditStatus, DocumentType } from "@/types/audit";
import { setFindingResolution, useAudits, useIsClient } from "@/lib/store/audits";
import { useT } from "@/lib/i18n";
import { AuditStatusBadge } from "@/components/ui/SeverityBadge";
import { ReconciliationMatrix, type SeverityFilter } from "@/components/reconciliation/ReconciliationMatrix";
import { InspectionPanel } from "./InspectionPanel";
import { RiskExposureCard } from "./RiskExposureCard";
import { CorrectionLetterModal } from "@/components/correction-letter/CorrectionLetterModal";

export function AuditDashboard({ id }: { id: string }) {
  const { lang, t } = useT();
  const isClient = useIsClient();
  const audits = useAudits();
  const report = audits.find((a) => a.id === id) ?? null;
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [filter, setFilter] = useState<SeverityFilter>("ALL");
  const [letterState, setLetterState] = useState<{
    finding: AuditFinding;
    targetDoc: DocumentType;
  } | null>(null);

  if (!isClient) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-10 text-[13.5px] text-[#6D7F78] sm:px-8">
        {t("Memuat laporan audit…", "Loading audit report…")}
      </div>
    );
  }

  if (!report) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8">
        <div className="rounded-xl border border-[#DCE6E0] bg-white p-8">
          <AlertTriangle className="mx-auto h-7 w-7 text-[#C68618]" />
          <h1 className="mt-3 text-[18px] font-semibold text-[#10211B]">
            {t("Laporan audit tidak ditemukan", "Audit report not found")}
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#4C6158]">
            {t(
              "Laporan disimpan lokal di sesi browser Anda agar dokumen kepabeanan tidak tersimpan di server.",
              "Reports are stored locally in your browser session to avoid retaining uploaded customs documents on the server.",
            )}
          </p>
          <Link
            href="/workspace?demo=1"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F3D2E] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#0A2B20]"
          >
            <Plus className="h-4 w-4" />
            {t("Mulai Audit Baru", "Start New Audit")}
          </Link>
        </div>
      </div>
    );
  }

  const defaultField =
    report.findings.find((f) => f.severity === "CRITICAL")?.field ??
    report.findings[0]?.field ??
    "blNumber";
  const activeField = selectedField ?? defaultField;
  const selectedFinding =
    report.findings.find((f) => f.field === activeField) ?? report.findings[0];

  const hasFallbackReason = report.documents.find((d) => d.fallbackReason)?.fallbackReason;
  const resolutions = report.resolutions ?? {};
  const unresolvedCritical = report.findings.filter(
    (f) => f.severity === "CRITICAL" && !resolutions[f.field],
  ).length;
  const unresolvedReview = report.findings.filter(
    (f) => (f.severity === "MISSING" || f.severity === "NEEDS_REVIEW") && !resolutions[f.field],
  ).length;
  const effectiveStatus: AuditStatus =
    unresolvedCritical > 0
      ? "ACTION_REQUIRED"
      : report.status === "EXTRACTION_INCOMPLETE"
        ? "EXTRACTION_INCOMPLETE"
        : unresolvedReview > 0
          ? "REVIEW_REQUIRED"
          : "READY_FOR_MANUAL_REVIEW";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-5 py-7 sm:px-8">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-4 border-b border-[#DCE6E0] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[#6D7F78]">
            <Link href="/overview" className="inline-flex items-center gap-1 hover:text-[#0F3D2E]">
              <ArrowLeft className="h-3.5 w-3.5" />
              {t("Ringkasan", "Overview")}
            </Link>
            <span>/</span>
            <span className="font-mono">{report.reference}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-[22px] font-bold tracking-tight text-[#10211B]">
              {t("Audit Pengiriman", "Shipment Audit")} {report.shipmentRef ? `· B/L ${report.shipmentRef}` : ""}
            </h1>
            <AuditStatusBadge status={effectiveStatus} />
          </div>

          <p className="mt-1 text-[12.5px] text-[#6D7F78]">
            {t("Diaudit", "Audited")}{" "}
            {new Date(report.createdAt).toLocaleString(lang === "id" ? "id-ID" : "en-GB", {
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            · {t("Selesai dalam", "Processed in")} {(report.durationMs / 1000).toFixed(2)}s ·{" "}
            {t("Toleransi berat", "Weight tolerance")} ±{report.thresholds.weightTolerancePct}%
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C2D4CA] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#10211B] hover:bg-[#F5FAF7]"
          >
            <Printer className="h-3.5 w-3.5" />
            {t("Cetak Laporan / PDF", "Print Report / PDF")}
          </button>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#0A2B20]"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("Audit Baru", "New Audit")}
          </Link>
        </div>
      </div>

      {/* Only surface a clean localized notice if AI fell back to offline parser */}
      {hasFallbackReason && (
        <div className="rounded-lg border border-[#EED7A7] bg-[#FDF6E7] px-4 py-2.5 text-[12px] text-[#8E560C]">
          {t(
            "Layanan Cloud AI sedang sibuk — dokumen tetap berhasil diproses otomatis menggunakan parser deterministik cadangan.",
            "Cloud AI was temporarily busy — documents were automatically processed using the deterministic fallback parser.",
          )}
        </div>
      )}

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#DCE6E0] bg-white px-4 py-3.5">
          <div className="text-[12px] font-medium text-[#52665E]">
            {t("Bidang Diaudit", "Fields Audited")}
          </div>
          <div className="mt-1 font-mono text-[24px] font-bold tabular-nums text-[#10211B]">
            {report.summary.fieldsChecked}
          </div>
          <div className="text-[11px] text-[#6D7F78]">{t("Lintas 4 dokumen", "Across 4 documents")}</div>
        </div>

        <div className="rounded-xl border border-[#DCE6E0] bg-white px-4 py-3.5">
          <div className="text-[12px] font-medium text-[#52665E]">{t("Cocok (Match)", "Match")}</div>
          <div className="mt-1 font-mono text-[24px] font-bold tabular-nums text-[#12805A]">
            {report.summary.match}
          </div>
          <div className="text-[11px] text-[#6D7F78]">
            {t("Konsisten di semua sumber", "Consistent across sources")}
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE6E0] bg-white px-4 py-3.5">
          <div className="text-[12px] font-medium text-[#52665E]">
            {t("Minor / Tinjau", "Minor / Review")}
          </div>
          <div className="mt-1 font-mono text-[24px] font-bold tabular-nums text-[#C68618]">
            {report.summary.minor + report.summary.missing + report.summary.needsReview}
          </div>
          <div className="text-[11px] text-[#6D7F78]">
            {report.summary.minor} {t("format", "formatting")} ·{" "}
            {report.summary.missing + report.summary.needsReview} {t("tinjau", "review")}
          </div>
        </div>

        <div
          className={`rounded-xl border px-4 py-3.5 ${
            unresolvedCritical > 0
              ? "border-[#F0C7C7] bg-[#FCEEEE]/50"
              : "border-[#C6E4D5] bg-[#EDF8F2]/70"
          }`}
        >
          <div
            className={`text-[12px] font-semibold ${
              unresolvedCritical > 0 ? "text-[#A82727]" : "text-[#12805A]"
            }`}
          >
            {t("Temuan Kritis Aktif", "Open Criticals")}
          </div>
          <div
            className={`mt-1 font-mono text-[24px] font-bold tabular-nums ${
              unresolvedCritical > 0 ? "text-[#B42D2D]" : "text-[#12805A]"
            }`}
          >
            {unresolvedCritical}
          </div>
          <div
            className={`text-[11px] ${
              unresolvedCritical > 0 ? "text-[#A82727]/85" : "text-[#12805A]"
            }`}
          >
            {unresolvedCritical > 0
              ? t("Perlu perbaikan pra-PIB", "Require correction pre-PIB")
              : t("Semua temuan kritis terverifikasi", "All criticals verified")}
          </div>
        </div>
      </div>

      {/* Rupiah at Risk */}
      <div className="print-break-avoid">
        <RiskExposureCard risk={report.risk} findings={report.findings} status={effectiveStatus} />
      </div>

      {/* Main Split: Reconciliation Matrix + Evidence Inspection Panel */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8 print-break-avoid">
          <ReconciliationMatrix
            findings={report.findings}
            resolutions={resolutions}
            selectedField={selectedFinding.field}
            filter={filter}
            onFilterChange={setFilter}
            onSelect={(f) => setSelectedField(f.field)}
            onOpenLetter={(finding, targetDoc) => setLetterState({ finding, targetDoc })}
          />
        </div>

        <div className="no-print min-w-0 xl:col-span-4">
          <InspectionPanel
            report={report}
            finding={selectedFinding}
            resolution={resolutions[selectedFinding.field]}
            onResolve={(field, note) => setFindingResolution(report.id, field, note)}
            onOpenLetter={(finding, targetDoc) => setLetterState({ finding, targetDoc })}
          />
        </div>
      </div>

      {/* Responsible AI footer disclaimer */}
      <div className="flex items-start gap-2.5 rounded-lg border border-[#DCE6E0] bg-white px-4 py-3 text-[12px] text-[#6D7F78]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" />
        <p>
          <strong>{t("Catatan Decision-Support:", "Decision-Support Notice:")}</strong>{" "}
          {t(
            "JalurHijau membantu verifikasi dokumen pra-pengajuan. Ekstraksi AI tetap dapat memiliki kesalahan dan nilai berkeyakinan rendah memerlukan verifikasi manusia. JalurHijau tidak menggantikan CEISA, tidak mengklasifikasikan HS Code, dan tidak menentukan jalur kepabeanan.",
            "JalurHijau assists pre-submission document verification. AI extraction may contain errors and low-confidence values require human review. JalurHijau does not replace CEISA, does not classify HS codes, and does not determine customs clearance channels.",
          )}
        </p>
      </div>

      {/* Correction Letter Modal */}
      {letterState && (
        <CorrectionLetterModal
          report={report}
          finding={letterState.finding}
          initialTargetDoc={letterState.targetDoc}
          onClose={() => setLetterState(null)}
        />
      )}
    </div>
  );
}
