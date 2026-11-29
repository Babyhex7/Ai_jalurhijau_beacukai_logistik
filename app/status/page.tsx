"use client";

import { useEffect, useState } from "react";
import { Cpu, ShieldCheck, Layers, Server } from "lucide-react";
import type { EngineStatusInfo } from "@/lib/ai/providers/types";
import { AUDIT_CONFIG } from "@/lib/audit-engine/config";

export default function SystemStatusPage() {
  const [status, setStatus] = useState<EngineStatusInfo | null>(null);

  useEffect(() => {
    fetch("/api/system")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: EngineStatusInfo | null) => d && setStatus(d))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-7 sm:px-8">
      <div className="border-b border-[#E2E6E3] pb-5">
        <p className="text-[12px] font-semibold uppercase tracking-wider text-[#17845B]">
          System Engine & Architecture
        </p>
        <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#1E2925]">
          Engine Status & Responsible AI
        </h1>
        <p className="mt-1 text-[13.5px] text-[#53605B]">
          Live provider configuration, deterministic audit thresholds, and private-inference readiness.
        </p>
      </div>

      {/* Providers */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E2925]">
              <Cpu className="h-4 w-4 text-[#17845B]" />
              Cloud AI (Gemini)
            </span>
            <span
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                status?.providers.gemini.configured
                  ? "bg-[#EDF7F2] text-[#146C4B]"
                  : "bg-[#EFF2EF] text-[#66736E]"
              }`}
            >
              {status?.providers.gemini.configured ? "Active" : "Standby"}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-[#53605B]">
            Model: {status?.providers.gemini.model ?? "gemini-3.1-flash-lite"}
          </p>
          <p className="mt-1 text-[12px] text-[#66736E]">
            {status?.providers.gemini.status ?? "Checking…"}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E2925]">
              <Server className="h-4 w-4 text-[#123B32]" />
              Private Runtime (Netra)
            </span>
            <span
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                status?.providers.netra.configured
                  ? "bg-[#EDF7F2] text-[#146C4B]"
                  : "bg-[#FDF6E7] text-[#8E560C]"
              }`}
            >
              {status?.providers.netra.configured ? "Connected" : "Ready"}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-[#53605B]">
            Model: {status?.providers.netra.model ?? "qwen3.6-35b"}
          </p>
          <p className="mt-1 text-[12px] text-[#66736E]">
            {status?.providers.netra.status ?? "Checking…"}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E2925]">
              <Layers className="h-4 w-4 text-[#53605B]" />
              Deterministic Parser
            </span>
            <span className="rounded bg-[#EDF7F2] px-2 py-0.5 text-[11px] font-medium text-[#146C4B]">
              Available
            </span>
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-[#53605B]">PDF text-layer regex</p>
          <p className="mt-1 text-[12px] text-[#66736E]">
            Offline demo fallback (explicitly labelled as non-AI whenever used).
          </p>
        </div>
      </div>

      {/* Deterministic engine thresholds */}
      <div className="rounded-lg border border-[#E2E6E3] bg-white p-5">
        <h2 className="text-[15px] font-semibold text-[#1E2925]">Deterministic Audit Engine</h2>
        <p className="mt-1 text-[13px] text-[#53605B]">
          AI is strictly isolated to document understanding and structured extraction. Every comparison, percentage
          calculation, and severity assignment runs in deterministic TypeScript.
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-md bg-[#F7F8F5] p-3">
            <dt className="text-[11.5px] text-[#66736E]">Weight Discrepancy Threshold</dt>
            <dd className="mt-0.5 font-mono text-[16px] font-semibold text-[#1E2925]">
              &gt; {AUDIT_CONFIG.weightTolerancePct}% → CRITICAL
            </dd>
          </div>
          <div className="rounded-md bg-[#F7F8F5] p-3">
            <dt className="text-[11.5px] text-[#66736E]">Minimum AI Confidence</dt>
            <dd className="mt-0.5 font-mono text-[16px] font-semibold text-[#1E2925]">
              &lt; {Math.round(AUDIT_CONFIG.minConfidence * 100)}% → NEEDS REVIEW
            </dd>
          </div>
          <div className="rounded-md bg-[#F7F8F5] p-3">
            <dt className="text-[11.5px] text-[#66736E]">Version</dt>
            <dd className="mt-0.5 font-mono text-[16px] font-semibold text-[#1E2925]">
              {status?.version ?? "0.1.0-mvp"}
            </dd>
          </div>
        </dl>
      </div>

      {/* Responsible AI & Positioning */}
      <div className="rounded-lg border border-[#E2E6E3] bg-white p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-[#123B32]" />
          <h2 className="text-[15px] font-semibold text-[#1E2925]">Scope & Responsible AI</h2>
        </div>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-[#53605B]">
          <li>JalurHijau is a pre-submission decision-support assistant for importers and PPJK teams.</li>
          <li>It does not replace CEISA, does not classify HS Codes, and never guarantees Green Channel treatment.</li>
          <li>Missing fields are never silently treated as MATCH; low-confidence extractions are flagged for manual review.</li>
          <li>Rupiah at Risk uses transparent, configurable synthetic assumptions — not official DJBC penalty calculations.</li>
          <li>Uploaded PDFs are processed in memory and not retained on the server.</li>
        </ul>
      </div>
    </div>
  );
}
