"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import type { RiskAssessment } from "@/types/audit";
import { idr } from "@/lib/risk-engine";

export function RiskExposureCard({ risk }: { risk: RiskAssessment }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-[#E2E6E3] bg-white p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#53605B]">
              Rupiah at Risk — Estimated Financial Exposure
            </span>
          </div>

          {risk.status === "insufficient" ? (
            <p className="mt-2 text-[16px] font-semibold text-[#8E560C]">
              Financial exposure requires additional information.
            </p>
          ) : (
            <div className="mt-1.5 flex items-baseline gap-3">
              <span
                className={`font-mono text-[28px] font-bold tracking-tight tabular-nums ${
                  risk.totalIdr > 0 ? "text-[#123B32]" : "text-[#16865B]"
                }`}
              >
                {idr(risk.totalIdr)}
              </span>
              <span className="text-[12px] text-[#77827C]">indicative pre-submission exposure</span>
            </div>
          )}

          <p className="mt-1 text-[12.5px] text-[#53605B]">{risk.message}</p>
        </div>

        {risk.components.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#D4DBD6] bg-[#F7F8F5] px-3 py-1.5 text-[12px] font-medium text-[#27332F] hover:bg-[#EFF2EF]"
          >
            <span>{expanded ? "Hide calculation basis" : "Show calculation basis"}</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* Compact component summary strip */}
      {risk.components.length > 0 && (
        <div className="mt-4 grid gap-3 border-t border-[#EFF2EF] pt-4 sm:grid-cols-3">
          {risk.components.map((c) => (
            <div key={c.key} className="rounded-md bg-[#F7F8F5] px-3 py-2.5">
              <div className="text-[11.5px] font-medium text-[#66736E]">{c.label}</div>
              <div className="mt-0.5 font-mono text-[15px] font-semibold tabular-nums text-[#1E2925]">
                {idr(c.amountIdr)}
              </div>
              <div className="mt-0.5 text-[11px] text-[#77827C]">{c.formula}</div>
            </div>
          ))}
        </div>
      )}

      {/* Transparent assumptions breakdown */}
      {expanded && risk.components.length > 0 && (
        <div className="mt-4 space-y-3 border-t border-[#E2E6E3] pt-4 text-[12px]">
          <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
            Transparent Model Basis ({risk.assumptionsLabel})
          </div>
          {risk.components.map((c) => (
            <div key={c.key} className="rounded border border-[#E2E6E3] p-3">
              <div className="flex items-center justify-between font-medium text-[#1E2925]">
                <span>{c.label}</span>
                <span className="font-mono tabular-nums">{idr(c.amountIdr)}</span>
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#53605B]">
                {c.basis.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex items-start gap-2 rounded bg-[#FDF6E7] px-3 py-2 text-[11.5px] text-[#8E560C]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Indicative estimate using synthetic demo assumptions. Actual demurrage, revision charges, and
              administrative sanctions under UU Kepabeanan depend on carrier tariffs, terminal rates, and DJBC
              determinations.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
