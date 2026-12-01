"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Info, Minus, Plus, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { AuditFinding, AuditStatus, RiskAssessment } from "@/types/audit";
import { assessRisk, idr } from "@/lib/risk-engine";
import { RISK_ASSUMPTIONS } from "@/lib/risk-engine/assumptions";
import { useT } from "@/lib/i18n";

const RATE_PRESETS = [1_500_000, 2_500_000, 3_500_000, 5_000_000] as const;

interface Props {
  risk: RiskAssessment;
  findings: AuditFinding[];
  status: AuditStatus;
}

const RISK_LABEL_I18N: Record<"delay" | "revision" | "administrative", { id: string; en: string }> = {
  delay: { id: "Estimasi biaya keterlambatan", en: "Estimated delay cost" },
  revision: { id: "Biaya revisi dokumen", en: "Document revision cost" },
  administrative: { id: "Eksposur administratif", en: "Administrative exposure" },
};

export function RiskExposureCard({ risk: initialRisk, findings, status }: Props) {
  const { t } = useT();
  const [expanded, setExpanded] = useState(false);
  const [containers, setContainers] = useState<number>(RISK_ASSUMPTIONS.containers);
  const [dailyRate, setDailyRate] = useState<number>(RISK_ASSUMPTIONS.dailyPortCostIdr);

  const isCustom =
    containers !== RISK_ASSUMPTIONS.containers || dailyRate !== RISK_ASSUMPTIONS.dailyPortCostIdr;

  const risk = useMemo(() => {
    if (!isCustom) return initialRisk;
    return assessRisk(findings, status, {
      ...RISK_ASSUMPTIONS,
      containers,
      dailyPortCostIdr: dailyRate,
      label: "Custom scenario assumptions (interactive simulator)",
    });
  }, [isCustom, initialRisk, findings, status, containers, dailyRate]);

  return (
    <div className="rounded-xl border border-[#DCE6E0] bg-white p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold text-[#12805A]">
              {t("Rupiah at Risk — Estimasi Eksposur Finansial", "Rupiah at Risk — Estimated Financial Exposure")}
            </span>
            {isCustom && (
              <span className="rounded bg-[#EAF3EE] px-2 py-0.5 text-[11px] font-medium text-[#0E322A]">
                {t("Simulasi Kustom", "Custom Simulation")}
              </span>
            )}
          </div>

          {risk.status === "insufficient" ? (
            <p className="mt-2 text-[16px] font-semibold text-[#8E560C]">
              {t(
                "Eksposur finansial memerlukan informasi tambahan.",
                "Financial exposure requires additional information.",
              )}
            </p>
          ) : (
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
              <span
                className={`font-mono text-[28px] font-bold tracking-tight tabular-nums ${
                  risk.totalIdr > 0 ? "text-[#0E322A]" : "text-[#12805A]"
                }`}
              >
                {idr(risk.totalIdr)}
              </span>
              <span className="text-[12px] text-[#6D7F78]">
                {t("estimasi eksposur indikatif pra-pengajuan", "indicative pre-submission exposure")}
              </span>
            </div>
          )}

          <p className="mt-1 text-[12.5px] text-[#4A5F57]">
            {risk.status === "estimated"
              ? t(
                  "Estimasi indikatif berdasarkan asumsi yang ditampilkan. Bukan perhitungan sanksi resmi bea cukai.",
                  "Indicative estimate based on the assumptions shown. Not an official customs penalty calculation.",
                )
              : risk.status === "none"
                ? t(
                    "Tidak ada temuan kritis — tidak ada eksposur yang diatribusikan. Item minor tetap perlu dicek manual.",
                    "No critical discrepancies — no exposure attributed. Minor or review items should still be checked manually.",
                  )
                : risk.message}
          </p>
        </div>

        {risk.components.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="no-print inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C2D4CA] bg-[#F5F8F6] px-3 py-1.5 text-[12px] font-medium text-[#13221D] hover:bg-[#EAF3EE]"
          >
            <span>
              {expanded
                ? t("Sembunyikan rincian", "Hide details")
                : t("Lihat rincian", "Show details")}
            </span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* Details: collapsed on screen to keep the matrix in view, always included in print */}
      <div className={expanded ? undefined : "hidden print:block"}>
        {/* Interactive assumptions simulator */}
        {risk.components.length > 0 && (
          <div className="no-print mt-4 flex flex-col gap-3 rounded-lg border border-[#DCE6E0] bg-[#F5F8F6] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4 text-[12px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0E322A]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#10B981]" />
                {t("Sesuaikan Asumsi:", "Adjust Assumptions:")}
              </span>

              <div className="flex items-center gap-2">
                <span className="text-[#4A5F57]">{t("Kontainer", "Containers")}:</span>
                <div className="inline-flex items-center rounded-md border border-[#C2D4CA] bg-white">
                  <button
                    type="button"
                    onClick={() => setContainers((c) => Math.max(1, c - 1))}
                    className="px-2 py-1 text-[#13221D] hover:bg-[#EAF3EE]"
                    aria-label="Decrease containers"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-7 text-center font-mono text-[12.5px] font-semibold tabular-nums">
                    {containers}
                  </span>
                  <button
                    type="button"
                    onClick={() => setContainers((c) => Math.min(10, c + 1))}
                    className="px-2 py-1 text-[#13221D] hover:bg-[#EAF3EE]"
                    aria-label="Increase containers"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[#4A5F57]">{t("Demurrage/hari", "Daily port cost")}:</span>
                {RATE_PRESETS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setDailyRate(rate)}
                    className={`rounded-md px-2 py-1 font-mono text-[11.5px] font-medium transition-colors ${
                      dailyRate === rate
                        ? "bg-[#0E322A] text-white"
                        : "border border-[#C2D4CA] bg-white text-[#4A5F57] hover:bg-[#EAF3EE]"
                    }`}
                  >
                    Rp{(rate / 1_000_000).toFixed(1).replace(".", ",")}jt
                  </button>
                ))}
              </div>
            </div>

            {isCustom && (
              <button
                type="button"
                onClick={() => {
                  setContainers(RISK_ASSUMPTIONS.containers);
                  setDailyRate(RISK_ASSUMPTIONS.dailyPortCostIdr);
                }}
                className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-[#12805A] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset default", "Reset default")}
              </button>
            )}
          </div>
        )}

        {/* Compact component summary strip */}
        {risk.components.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {risk.components.map((c) => (
              <div key={c.key} className="rounded-lg border border-[#E6EFEA] bg-[#F5F8F6]/70 px-3.5 py-2.5">
                <div className="text-[11.5px] font-medium text-[#4A5F57]">
                  {t(RISK_LABEL_I18N[c.key].id, RISK_LABEL_I18N[c.key].en)}
                </div>
                <div className="mt-0.5 font-mono text-[15px] font-semibold tabular-nums text-[#13221D]">
                  {idr(c.amountIdr)}
                </div>
                <div className="mt-0.5 text-[11px] text-[#6D7F78]">{c.formula}</div>
              </div>
            ))}
          </div>
        )}

        {/* Transparent assumptions breakdown */}
        {risk.components.length > 0 && (
          <div className="mt-4 space-y-3 border-t border-[#DCE6E0] pt-4 text-[12px]">
            <div className="text-[11.5px] font-semibold text-[#4A5F57]">
              {t("Dasar Model Transparan", "Transparent Model Basis")} ({risk.assumptionsLabel})
            </div>
            {risk.components.map((c) => (
              <div key={c.key} className="rounded-lg border border-[#DCE6E0] p-3">
                <div className="flex items-center justify-between font-medium text-[#13221D]">
                  <span>{t(RISK_LABEL_I18N[c.key].id, RISK_LABEL_I18N[c.key].en)}</span>
                  <span className="font-mono tabular-nums">{idr(c.amountIdr)}</span>
                </div>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#4A5F57]">
                  {c.basis.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex items-start gap-2 rounded-lg bg-[#FDF6E7] px-3 py-2 text-[11.5px] text-[#8E560C]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {t(
                  "Estimasi indikatif menggunakan asumsi demo sintetis. Biaya demurrage, revisi dokumen, dan sanksi administratif berdasarkan UU Kepabeanan bergantung pada tarif pelayaran, terminal, serta penetapan DJBC.",
                  "Indicative estimate using synthetic demo assumptions. Actual demurrage, revision charges, and administrative sanctions under UU Kepabeanan depend on carrier tariffs, terminal rates, and DJBC determinations.",
                )}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
