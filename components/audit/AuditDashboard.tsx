"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Plus, AlertTriangle, Cpu, ShieldCheck } from "lucide-react";
import { DOCUMENT_SHORT, type AuditFinding, type DocumentType } from "@/types/audit";
import { useAudits, useIsClient } from "@/lib/store/audits";
import { useT } from "@/lib/i18n";
import { AuditStatusBadge } from "@/components/ui/SeverityBadge";
import { ReconciliationMatrix, type SeverityFilter } from "@/components/reconciliation/ReconciliationMatrix";
import { InspectionPanel } from "./InspectionPanel";
import { RiskExposureCard } from "./RiskExposureCard";
import { CorrectionLetterModal } from "@/components/correction-letter/CorrectionLetterModal";

export function AuditDashboard({ id }: { id: string }) {
  const { t } = useT();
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
      <div className="mx-auto max-w-7xl px-5 py-10 text-[13.5px] text-[#66736E] sm:px-8">
        Loading audit report…
      </div>
    );
  }

  if (!report) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8">
        <div className="rounded-lg border border-[#E2E6E3] bg-white p-8">
          <AlertTriangle className="mx-auto h-7 w-7 text-[#C68618]" />
          <h1 className="mt-3 text-[18px] font-semibold text-[#1E2925]">Audit report not found</h1>
          <p className="mt-1.5 text-[13.5px] text-[#53605B]">
            Reports are stored locally in your browser session to avoid retaining uploaded customs documents on the
            server.
          </p>
          <Link
            href="/workspace"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#123B32] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0D2C25]"
          >
            <Plus className="h-4 w-4" />
            Start New Audit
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

  const usedRulesFallback = report.documents.some((d) => d.method === "rules");
  const hasFallbackReason = report.documents.find((d) => d.fallbackReason)?.fallbackReason;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.reference}-audit-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-5 py-7 sm:px-8">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-4 border-b border-[#E2E6E3] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[#6D7F78]">
            <Link href="/overview" className="inline-flex items-center gap-1 hover:text-[#0E322A]">
              <ArrowLeft className="h-3.5 w-3.5" />
              {t("Ringkasan", "Overview")}
            </Link>
            <span>/</span>
            <span className="font-mono">{report.reference}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-[22px] font-semibold tracking-tight text-[#1E2925]">
              Shipment Audit {report.shipmentRef ? `· B/L ${report.shipmentRef}` : ""}
            </h1>
            <AuditStatusBadge status={report.status} />
          </div>

          <p className="mt-1 text-[12.5px] text-[#66736E]">
            Audited {new Date(report.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} ·
            Processed in {(report.durationMs / 1000).toFixed(2)}s · Weight tolerance ±{report.thresholds.weightTolerancePct}%
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DBD6] bg-white px-3 py-2 text-[12.5px] font-medium text-[#27332F] hover:bg-[#EFF2EF]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#123B32] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#0D2C25]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Audit
          </Link>
        </div>
      </div>

      {/* Extraction provenance banner (transparent about AI vs deterministic parser) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E2E6E3] bg-white px-4 py-2.5 text-[12px]">
        <div className="flex flex-wrap items-center gap-2 text-[#53605B]">
          <Cpu className="h-3.5 w-3.5 text-[#123B32]" />
          <span className="font-medium text-[#1E2925]">Extraction provenance:</span>
          {report.documents.map((d) => (
            <span
              key={d.documentType}
              className="rounded bg-[#F7F8F5] px-2 py-0.5 font-mono text-[11px] text-[#27332F] ring-1 ring-[#E2E6E3]"
            >
              {DOCUMENT_SHORT[d.documentType]}:{" "}
              {d.method === "rules" ? "Deterministic Parser" : d.model ?? d.method}
            </span>
          ))}
        </div>
        {usedRulesFallback && (
          <span className="text-[11.5px] text-[#8E560C]">
            {hasFallbackReason ?? "Demo mode: extracted with deterministic PDF text parser (no AI key configured)."}
          </span>
        )}
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#E2E6E3] bg-white px-4 py-3.5">
          <div className="text-[11.5px] font-medium text-[#66736E]">Fields Audited</div>
          <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#1E2925]">
            {report.summary.fieldsChecked}
          </div>
          <div className="text-[11px] text-[#77827C]">Across 4 documents</div>
        </div>

        <div className="rounded-lg border border-[#E2E6E3] bg-white px-4 py-3.5">
          <div className="text-[11.5px] font-medium text-[#66736E]">Match</div>
          <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#16865B]">
            {report.summary.match}
          </div>
          <div className="text-[11px] text-[#77827C]">Consistent across sources</div>
        </div>

        <div className="rounded-lg border border-[#E2E6E3] bg-white px-4 py-3.5">
          <div className="text-[11.5px] font-medium text-[#66736E]">Minor / Review</div>
          <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#C68618]">
            {report.summary.minor + report.summary.missing + report.summary.needsReview}
          </div>
          <div className="text-[11px] text-[#77827C]">
            {report.summary.minor} formatting · {report.summary.missing + report.summary.needsReview} review
          </div>
        </div>

        <div className="rounded-lg border border-[#F0C7C7] bg-[#FCEEEE]/45 px-4 py-3.5">
          <div className="text-[11.5px] font-medium text-[#A82727]">Critical Discrepancies</div>
          <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#B42D2D]">
            {report.summary.critical}
          </div>
          <div className="text-[11px] text-[#A82727]/80">Require correction pre-PIB</div>
        </div>
      </div>

      {/* Rupiah at Risk */}
      <RiskExposureCard risk={report.risk} findings={report.findings} status={report.status} />

      {/* Main Split: Reconciliation Matrix + Evidence Inspection Panel */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <ReconciliationMatrix
            findings={report.findings}
            selectedField={selectedFinding.field}
            filter={filter}
            onFilterChange={setFilter}
            onSelect={(f) => setSelectedField(f.field)}
            onOpenLetter={(finding, targetDoc) => setLetterState({ finding, targetDoc })}
          />
        </div>

        <div className="min-w-0 xl:col-span-4">
          <InspectionPanel
            report={report}
            finding={selectedFinding}
            onOpenLetter={(finding, targetDoc) => setLetterState({ finding, targetDoc })}
          />
        </div>
      </div>

      {/* Responsible AI footer disclaimer */}
      <div className="flex items-start gap-2.5 rounded-md border border-[#E2E6E3] bg-white px-4 py-3 text-[12px] text-[#66736E]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#123B32]" />
        <p>
          <strong>Decision-Support Notice:</strong> JalurHijau assists pre-submission document verification. AI
          extraction may contain errors and low-confidence values require human review. JalurHijau does not replace
          CEISA, does not classify HS codes, and does not determine customs clearance channels.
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
