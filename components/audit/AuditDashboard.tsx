"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Plus, AlertTriangle, ShieldCheck, CheckCircle2 } from "lucide-react";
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
        <div className="rounded-2xl border border-[#DCE6E0] bg-white p-8">
          <AlertTriangle className="mx-auto h-7 w-7 text-[#C68618]" />
          <h1 className="mt-3 text-[18px] font-semibold text-[#10211B]">
            {t("Laporan audit tidak ditemukan", "Audit report not found")}
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#4C6158]">
            {t(
              "Riwayat audit tersimpan di perangkat ini untuk menjaga privasi dokumen pengiriman Anda.",
              "Audit history is saved on this device to protect your shipment document privacy.",
            )}
          </p>
          <Link
            href="/workspace?demo=1"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B3327] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#08241C]"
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

  const statusHeadline =
    effectiveStatus === "ACTION_REQUIRED"
      ? t(
          `${unresolvedCritical} temuan kritis perlu ditinjau sebelum pengajuan PIB. Klik baris di matriks untuk memeriksa bukti halaman atau membuat surat koreksi.`,
          `${unresolvedCritical} critical discrepancy(ies) require attention before PIB filing. Select any row below to inspect page evidence or draft a correction letter.`,
        )
      : effectiveStatus === "REVIEW_REQUIRED"
        ? t(
            `${unresolvedReview} bidang memerlukan verifikasi manual operator karena data belum lengkap atau basis nilai berbeda.`,
            `${unresolvedReview} field(s) require manual operator verification due to incomplete data or differing valuation bases.`,
          )
        : t(
            "Tidak ada konflik kritis aktif. Silakan lakukan tinjauan akhir sebelum tim Anda mengajukan melalui CEISA.",
            "No open critical conflicts remain. Complete your final human review before submitting through CEISA.",
          );

  const topAccent =
    effectiveStatus === "ACTION_REQUIRED"
      ? "border-t-[#CF3E3E]"
      : effectiveStatus === "READY_FOR_MANUAL_REVIEW"
        ? "border-t-[#10A86B]"
        : "border-t-[#D99A28]";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-5 py-7 sm:px-8">
      {/* Unified Executive Header + KPI Card */}
      <div className={`overflow-hidden rounded-2xl border border-[#DCE6E0] border-t-[3px] ${topAccent} bg-white shadow-[0_6px_24px_-16px_rgba(11,51,39,0.12)]`}>
        <div className="flex flex-col gap-4 border-b border-[#EEF3F0] px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[12px] text-[#6D7F78]">
              <Link href="/overview" className="inline-flex items-center gap-1 font-medium hover:text-[#0B3327]">
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("Ringkasan", "Overview")}
              </Link>
              <span>/</span>
              <span className="font-mono">{report.reference}</span>
              <span>·</span>
              <span>
                {new Date(report.createdAt).toLocaleString(lang === "id" ? "id-ID" : "en-GB", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-[22px] font-bold tracking-tight text-[#0B251D]">
                {t("Audit Konsistensi Dokumen", "Document Consistency Audit")}
                {report.shipmentRef ? ` · B/L ${report.shipmentRef}` : ""}
              </h1>
              <AuditStatusBadge status={effectiveStatus} />
            </div>

            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#4C6158]">
              {statusHeadline}
            </p>
          </div>

          <div className="no-print flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C2D4CA] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#0B3327] transition-colors hover:bg-[#F5FAF7]"
            >
              <Printer className="h-3.5 w-3.5" />
              {t("Cetak Laporan / PDF", "Print Report / PDF")}
            </button>
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B3327] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#08241C]"
            >
              <Plus className="h-3.5 w-3.5 text-[#10A86B]" />
              {t("Audit Baru", "New Audit")}
            </Link>
          </div>
        </div>

        {/* Clean 4-column metric bar integrated inside the header card */}
        <div className="grid grid-cols-2 divide-x divide-y divide-[#EEF3F0] sm:grid-cols-4 sm:divide-y-0">
          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-medium text-[#52665E]">
              {t("Bidang Diaudit", "Fields Audited")}
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-[22px] font-bold tabular-nums text-[#10211B]">
                {report.summary.fieldsChecked}
              </span>
              <span className="text-[11px] text-[#6D7F78]">{t("4 dokumen", "4 documents")}</span>
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-medium text-[#52665E]">{t("Cocok", "Match")}</div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-[22px] font-bold tabular-nums text-[#10A86B]">
                {report.summary.match}
              </span>
              <span className="text-[11px] text-[#6D7F78]">{t("konsisten", "consistent")}</span>
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-medium text-[#52665E]">
              {t("Minor / Tinjau", "Minor / Review")}
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-[22px] font-bold tabular-nums text-[#C68618]">
                {report.summary.minor + unresolvedReview}
              </span>
              <span className="text-[11px] text-[#6D7F78]">
                {report.summary.minor} {t("format", "format")} · {unresolvedReview} {t("tinjau", "review")}
              </span>
            </div>
          </div>

          <div
            className={`px-5 py-3.5 ${
              unresolvedCritical > 0 ? "bg-[#FCEEEE]/45" : "bg-[#EDF8F2]/55"
            }`}
          >
            <div
              className={`text-[11.5px] font-semibold ${
                unresolvedCritical > 0 ? "text-[#A82727]" : "text-[#10A86B]"
              }`}
            >
              {t("Kritis Aktif", "Open Criticals")}
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span
                className={`font-mono text-[22px] font-bold tabular-nums ${
                  unresolvedCritical > 0 ? "text-[#B42D2D]" : "text-[#10A86B]"
                }`}
              >
                {unresolvedCritical}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] ${
                  unresolvedCritical > 0 ? "text-[#A82727]/85" : "text-[#10A86B]"
                }`}
              >
                {unresolvedCritical > 0 ? (
                  t("perlu koreksi", "needs action")
                ) : (
                  <>
                    <CheckCircle2 className="h-3 w-3" />
                    {t("terverifikasi", "verified")}
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Fallback notice only if Cloud AI timed out */}
      {hasFallbackReason && (
        <div className="rounded-xl border border-[#EED7A7] bg-[#FDF6E7] px-4 py-2.5 text-[12px] text-[#8E560C]">
          {t(
            "Layanan Cloud AI sedang sibuk — dokumen tetap berhasil diproses otomatis menggunakan parser deterministik cadangan.",
            "Cloud AI was temporarily busy — documents were automatically processed using the deterministic fallback parser.",
          )}
        </div>
      )}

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

      {/* Responsible AI footer disclaimer — consistent with Landing Page */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE6E0] bg-white px-4 py-3 text-[12px] text-[#6D7F78]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3327]" />
        <p>
          <strong>{t("Catatan Verifikasi:", "Verification Notice:")}</strong>{" "}
          {t(
            "JalurHijau adalah asisten verifikasi kualitas dokumen pra-pengajuan yang independen. Tidak menggantikan CEISA, tidak menetapkan klasifikasi HS Code resmi, tidak menentukan jalur kepabeanan, dan keputusan akhir tetap berada di tangan operator Anda.",
            "JalurHijau is an independent pre-submission document quality assurance assistant. It does not replace CEISA, provide official HS Code classification, or determine customs clearance channels; final review remains with your team.",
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
