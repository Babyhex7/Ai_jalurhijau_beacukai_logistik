"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, FilePlus2, Sparkles, Trash2, CheckCircle2, ShieldAlert } from "lucide-react";
import type { AuditReport } from "@/types/audit";
import { deleteAudit, listAudits } from "@/lib/store/audits";
import { AuditStatusBadge } from "@/components/ui/SeverityBadge";
import { idr } from "@/lib/risk-engine";

export default function OverviewPage() {
  const [audits, setAudits] = useState<AuditReport[]>([]);

  useEffect(() => {
    setAudits(listAudits());
  }, []);

  const handleDelete = (id: string) => {
    deleteAudit(id);
    setAudits(listAudits());
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-7 sm:px-8">
      {/* Compact operational header */}
      <div className="flex flex-col gap-4 border-b border-[#E2E6E3] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#17845B]">
            JalurHijau · Pre-Submission Compliance Workspace
          </p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-[#1E2925]">
            Periksa Sebelum Dikirim. Cegah Sebelum Terlambat.
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-[#53605B]">
            Before submitting a Draft PIB to CEISA, verify that your Commercial Invoice, Packing List, Bill of
            Lading, and Draft PIB tell the exact same story. AI extracts structured fields; deterministic rules
            detect discrepancies.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            href="/workspace"
            className="inline-flex items-center gap-2 rounded-md bg-[#123B32] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#0D2C25]"
          >
            <FilePlus2 className="h-4 w-4" />
            Start New Audit
          </Link>
        </div>
      </div>

      {/* 3-step operational summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#17845B]">
            01 · AI Extraction
          </div>
          <h2 className="mt-1 text-[14px] font-semibold text-[#1E2925]">Four documents, seven critical fields</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#53605B]">
            Extracts B/L number, Consignee, HS Code, Gross & Net Weight, Packages, and Declared Value with page
            citations and raw values preserved.
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#17845B]">
            02 · Deterministic Audit
          </div>
          <h2 className="mt-1 text-[14px] font-semibold text-[#1E2925]">Zero LLM math hallucinations</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#53605B]">
            All weight tolerances (±0.5%), package counts, HS digits, and Incoterm checks run in pure TypeScript —
            separating formatting noise from real risk.
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#17845B]">
            03 · Actionable Correction
          </div>
          <h2 className="mt-1 text-[14px] font-semibold text-[#1E2925]">Exposure & correction letters</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#53605B]">
            Translates critical findings into transparent Rupiah at Risk estimates and drafts correction letters for
            shipping lines, suppliers, or PPJK teams.
          </p>
        </div>
      </div>

      {/* Recent local audits */}
      <div className="rounded-lg border border-[#E2E6E3] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E6E3] px-4 py-3.5">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#1E2925]">Recent Audits (This Browser)</h2>
            <p className="text-[12px] text-[#66736E]">
              Stored locally in browser storage. Uploaded PDFs are never persisted on the server.
            </p>
          </div>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#17845B] hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try Demo Shipment
          </Link>
        </div>

        {audits.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#9BA6A0]" />
            <p className="mt-2.5 text-[14px] font-medium text-[#1E2925]">No audits run yet</p>
            <p className="mt-1 text-[12.5px] text-[#66736E]">
              Upload four shipment PDFs or load the bundled synthetic demo shipment in one click.
            </p>
            <Link
              href="/workspace"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#123B32] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#123B32] hover:bg-[#EDF7F2]"
            >
              Open Audit Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E2E6E3] bg-[#F7F8F5] text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
                  <th className="px-4 py-2.5">Audit Ref</th>
                  <th className="px-3 py-2.5">B/L Reference</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Discrepancies</th>
                  <th className="px-3 py-2.5">Est. Exposure</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF2EF]">
                {audits.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F7F8F5]">
                    <td className="px-4 py-3 font-mono text-[12.5px] font-medium text-[#1E2925]">
                      <Link href={`/audit/${a.id}`} className="hover:text-[#17845B] hover:underline">
                        {a.reference}
                      </Link>
                    </td>
                    <td className="px-3 py-3 font-mono text-[12.5px] text-[#53605B]">
                      {a.shipmentRef ?? "—"}
                    </td>
                    <td className="px-3 py-3">
                      <AuditStatusBadge status={a.status} />
                    </td>
                    <td className="px-3 py-3 tabular-nums text-[12.5px]">
                      <span className="font-semibold text-[#B42D2D]">{a.summary.critical} critical</span>
                      <span className="text-[#77827C]"> · {a.summary.minor} minor</span>
                    </td>
                    <td className="px-3 py-3 font-mono text-[12.5px] tabular-nums text-[#1E2925]">
                      {a.risk.status === "estimated" ? idr(a.risk.totalIdr) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/audit/${a.id}`}
                          className="rounded border border-[#D4DBD6] bg-white px-2.5 py-1 text-[12px] font-medium text-[#123B32] hover:bg-[#EDF7F2]"
                        >
                          Open
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(a.id)}
                          className="rounded p-1 text-[#77827C] hover:bg-[#FCEEEE] hover:text-[#B42D2D]"
                          aria-label={`Delete audit ${a.reference}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Clear positioning note */}
      <div className="flex items-start gap-2.5 rounded-md border border-[#E2E6E3] bg-white px-4 py-3 text-[12px] text-[#66736E]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#123B32]" />
        <p>
          JalurHijau is a pre-submission document quality assurance assistant. It is not an official customs
          clearance platform, does not integrate with CEISA, and does not guarantee Green Channel treatment.
        </p>
      </div>
    </div>
  );
}
