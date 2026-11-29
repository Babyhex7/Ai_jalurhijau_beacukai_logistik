"use client";

import { useEffect, useState } from "react";
import { Cpu, ShieldCheck, Layers, Server } from "lucide-react";
import type { EngineStatusInfo } from "@/lib/ai/providers/types";
import { AUDIT_CONFIG } from "@/lib/audit-engine/config";
import { useT } from "@/lib/i18n";

export default function SystemStatusPage() {
  const { t } = useT();
  const [status, setStatus] = useState<EngineStatusInfo | null>(null);

  useEffect(() => {
    fetch("/api/system")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: EngineStatusInfo | null) => d && setStatus(d))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-7 sm:px-8">
      <div className="border-b border-[#DCE6E0] pb-5">
        <p className="text-[12px] font-semibold text-[#12805A]">
          {t("Status Mesin & Arsitektur", "System Engine & Architecture")}
        </p>
        <h1 className="mt-1 text-[22px] font-bold tracking-tight text-[#10211B]">
          {t("Status Mesin AI & Responsible AI", "Engine Status & Responsible AI")}
        </h1>
        <p className="mt-1 text-[13.5px] text-[#4C6158]">
          {t(
            "Konfigurasi provider aktif, ambang batas audit deterministik, dan kesiapan private inference.",
            "Live provider configuration, deterministic audit thresholds, and private-inference readiness.",
          )}
        </p>
      </div>

      {/* Providers */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#DCE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#10211B]">
              <Cpu className="h-4 w-4 text-[#10B981]" />
              Cloud AI (Gemini)
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                status?.providers.gemini.configured
                  ? "bg-[#EDF8F2] text-[#12805A]"
                  : "bg-[#F5F8F6] text-[#6D7F78]"
              }`}
            >
              {status?.providers.gemini.configured ? t("Aktif", "Active") : t("Siaga", "Standby")}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-[#4C6158]">
            Model: {status?.providers.gemini.model ?? "gemini-3.1-flash-lite"}
          </p>
          <p className="mt-1 text-[12px] text-[#6D7F78]">
            {status?.providers.gemini.status ?? t("Memeriksa…", "Checking…")}
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#10211B]">
              <Server className="h-4 w-4 text-[#0F3D2E]" />
              Private Runtime (Netra)
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                status?.providers.netra.configured
                  ? "bg-[#EDF8F2] text-[#12805A]"
                  : "bg-[#FDF6E7] text-[#8E560C]"
              }`}
            >
              {status?.providers.netra.configured ? t("Terhubung", "Connected") : t("Siap", "Ready")}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-[#4C6158]">
            Model: {status?.providers.netra.model ?? "qwen3.6-35b"}
          </p>
          <p className="mt-1 text-[12px] text-[#6D7F78]">
            {status?.providers.netra.status ?? t("Memeriksa…", "Checking…")}
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#10211B]">
              <Layers className="h-4 w-4 text-[#52665E]" />
              {t("Parser Deterministik", "Deterministic Parser")}
            </span>
            <span className="rounded-md bg-[#EDF8F2] px-2 py-0.5 text-[11px] font-semibold text-[#12805A]">
              {t("Tersedia", "Available")}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-[#4C6158]">PDF text-layer regex</p>
          <p className="mt-1 text-[12px] text-[#6D7F78]">
            {t(
              "Fallback offline untuk demo (selalu diberi label non-AI bila digunakan).",
              "Offline demo fallback (explicitly labelled as non-AI whenever used).",
            )}
          </p>
        </div>
      </div>

      {/* Deterministic engine thresholds */}
      <div className="rounded-xl border border-[#DCE6E0] bg-white p-5">
        <h2 className="text-[15px] font-semibold text-[#10211B]">
          {t("Mesin Audit Deterministik", "Deterministic Audit Engine")}
        </h2>
        <p className="mt-1 text-[13px] text-[#4C6158]">
          {t(
            "AI hanya digunakan untuk pemahaman dan ekstraksi dokumen. Semua perbandingan angka, persentase selisih, dan klasifikasi tingkat keparahan dijalankan di kode TypeScript deterministik.",
            "AI is strictly isolated to document understanding and structured extraction. Every comparison, percentage calculation, and severity assignment runs in deterministic TypeScript.",
          )}
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-[#F5F8F6] p-3">
            <dt className="text-[11.5px] text-[#6D7F78]">
              {t("Ambang Selisih Berat", "Weight Discrepancy Threshold")}
            </dt>
            <dd className="mt-0.5 font-mono text-[15px] font-semibold text-[#10211B]">
              &gt; {AUDIT_CONFIG.weightTolerancePct}% → CRITICAL
            </dd>
          </div>
          <div className="rounded-lg bg-[#F5F8F6] p-3">
            <dt className="text-[11.5px] text-[#6D7F78]">
              {t("Minimum Keyakinan AI", "Minimum AI Confidence")}
            </dt>
            <dd className="mt-0.5 font-mono text-[15px] font-semibold text-[#10211B]">
              &lt; {Math.round(AUDIT_CONFIG.minConfidence * 100)}% → NEEDS REVIEW
            </dd>
          </div>
          <div className="rounded-lg bg-[#F5F8F6] p-3">
            <dt className="text-[11.5px] text-[#6D7F78]">{t("Versi", "Version")}</dt>
            <dd className="mt-0.5 font-mono text-[15px] font-semibold text-[#10211B]">
              {status?.version ?? "0.1.0-mvp"}
            </dd>
          </div>
        </dl>
      </div>

      {/* Responsible AI & Positioning */}
      <div className="rounded-xl border border-[#DCE6E0] bg-white p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-[#0F3D2E]" />
          <h2 className="text-[15px] font-semibold text-[#10211B]">
            {t("Batasan & Responsible AI", "Scope & Responsible AI")}
          </h2>
        </div>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-[#4C6158]">
          <li>
            {t(
              "JalurHijau adalah asisten verifikasi pra-pengajuan (decision-support) untuk importir dan tim PPJK.",
              "JalurHijau is a pre-submission decision-support assistant for importers and PPJK teams.",
            )}
          </li>
          <li>
            {t(
              "Tidak menggantikan CEISA, tidak menetapkan klasifikasi HS Code, dan tidak menjamin penetapan Jalur Hijau.",
              "It does not replace CEISA, does not classify HS Codes, and never guarantees Green Channel treatment.",
            )}
          </li>
          <li>
            {t(
              "Field kosong tidak pernah dianggap MATCH; hasil ekstraksi dengan keyakinan rendah otomatis ditandai Needs Manual Review.",
              "Missing fields are never silently treated as MATCH; low-confidence extractions are flagged for manual review.",
            )}
          </li>
          <li>
            {t(
              "Rupiah at Risk menggunakan asumsi sintetis yang transparan dan dapat disesuaikan — bukan perhitungan sanksi resmi DJBC.",
              "Rupiah at Risk uses transparent, adjustable synthetic assumptions — not official DJBC penalty calculations.",
            )}
          </li>
          <li>
            {t(
              "PDF yang diunggah diproses di memori dan tidak disimpan permanen di server.",
              "Uploaded PDFs are processed in memory and not retained on the server.",
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}
