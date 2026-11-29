"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Mail,
  Check,
  AlertCircle,
  Scale,
  Shield,
  FileCheck2,
  Sparkles,
  ChevronDown,
  Users,
  Building2,
  Ship,
  ClipboardCheck,
} from "lucide-react";
import { useT } from "@/lib/i18n";
import { LangToggle } from "@/components/ui/LangToggle";
import { JalurHijauLogo } from "@/components/ui/JalurHijauLogo";

type RowKey = "gross" | "hs" | "pkgs" | "consignee";
type PreviewTab = "matrix" | "letter";

interface PreviewRow {
  key: RowKey;
  fieldId: string;
  fieldEn: string;
  invoice: string;
  packing: string;
  bl: string;
  pib: string;
  badCol: "bl" | "pib" | null;
  minorCol?: "bl";
  severity: "CRITICAL" | "MINOR";
  delta?: string;
  ruleId: string;
  ruleEn: string;
  summaryId: string;
  summaryEn: string;
  actionId: string;
  actionEn: string;
  recipientId: string;
  recipientEn: string;
  letterSubjectId: string;
  letterSubjectEn: string;
  letterBodyId: string;
  letterBodyEn: string;
}

const PREVIEW_ROWS: PreviewRow[] = [
  {
    key: "gross",
    fieldId: "Berat Kotor",
    fieldEn: "Gross Weight",
    invoice: "12,500 KG",
    packing: "12,500 KG",
    bl: "12,800 KG",
    pib: "12,500 KG",
    badCol: "bl",
    severity: "CRITICAL",
    delta: "+2.40%",
    ruleId: "Melewati toleransi terkonfigurasi ±0,5%",
    ruleEn: "Exceeds configured ±0.5% tolerance",
    summaryId: "Bill of Lading mencatat 12,800 KG (+300 KG / +2,40%) dibanding nilai rujukan Packing List & Invoice (12,500 KG).",
    summaryEn: "Bill of Lading shows 12,800 KG (+300 KG / +2.40%) against the Packing List & Invoice reference (12,500 KG).",
    actionId: "Konfirmasi berat kotor aktual ke pelayaran dan minta revisi B/L sebelum pengajuan.",
    actionEn: "Confirm actual gross weight with the carrier and request a B/L amendment before filing.",
    recipientId: "Pelayaran / Forwarder — Tim Dokumen",
    recipientEn: "Shipping Line / Forwarder — Documentation",
    letterSubjectId: "Permintaan Revisi Bill of Lading — B/L MAEU123456789 (Berat Kotor)",
    letterSubjectEn: "Request for Correction of Bill of Lading — B/L MAEU123456789",
    letterBodyId:
      "Yth. Tim Dokumen Pelayaran,\n\nPada verifikasi pra-pengajuan B/L MAEU123456789, ditemukan selisih berat kotor:\n• Tercatat di B/L: 12,800 KG\n• Nilai rujukan Packing List & Invoice: 12,500 KG (+2,40%)\n\nMohon bantuan peninjauan dan penerbitan revisi B/L sebelum pengajuan PIB.",
    letterBodyEn:
      "Dear Carrier Documentation Team,\n\nDuring pre-submission verification for B/L MAEU123456789, we found a gross weight discrepancy:\n• Current value on B/L: 12,800 KG\n• Reference value on Packing List & Invoice: 12,500 KG (+2.40%)\n\nPlease review and assist in issuing a corrected B/L prior to customs filing.",
  },
  {
    key: "hs",
    fieldId: "HS Code",
    fieldEn: "HS Code",
    invoice: "8471.30.10",
    packing: "8471.30.10",
    bl: "—",
    pib: "8471.30.90",
    badCol: "pib",
    severity: "CRITICAL",
    ruleId: "Perbedaan digit sub-pos HS Code",
    ruleEn: "HS Code digit mismatch across sources",
    summaryId: "Draft PIB mencantumkan 8471.30.90 sementara dokumen pendukung (Invoice & Packing List) mencantumkan 8471.30.10.",
    summaryEn: "Draft PIB declares 8471.30.90 while supporting documents (Invoice & Packing List) show 8471.30.10.",
    actionId: "Verifikasi klasifikasi HS Code yang benar bersama Ahli Kepabeanan berwenang.",
    actionEn: "Verify the authoritative HS Code classification with a licensed customs specialist.",
    recipientId: "Tim Dokumen PPJK (Internal)",
    recipientEn: "Internal PPJK Documentation Team",
    letterSubjectId: "Perbaikan Internal Draft PIB — B/L MAEU123456789 (HS Code)",
    letterSubjectEn: "Internal Revision Required: Draft PIB — B/L MAEU123456789 (HS Code)",
    letterBodyId:
      "Yth. Tim Dokumen PPJK,\n\nDitemukan perbedaan Pos Tarif/HS pada Draft PIB sebelum pengajuan:\n• Nilai di Draft PIB: 8471.30.90\n• Nilai rujukan Invoice & Packing List: 8471.30.10\n\nMohon konfirmasi ulang bersama Ahli Kepabeanan sebelum pengajuan ke CEISA.",
    letterBodyEn:
      "Dear Internal PPJK Team,\n\nA tariff classification mismatch was detected on the Draft PIB:\n• Current value on Draft PIB: 8471.30.90\n• Reference on Invoice & Packing List: 8471.30.10\n\nPlease verify with the licensed customs specialist prior to CEISA submission.",
  },
  {
    key: "pkgs",
    fieldId: "Jumlah Kemasan",
    fieldEn: "Total Packages",
    invoice: "500 CTNS",
    packing: "500 CTNS",
    bl: "500 CTNS",
    pib: "480 CTNS",
    badCol: "pib",
    severity: "CRITICAL",
    delta: "−20 pkgs",
    ruleId: "Jumlah kemasan harus identik dengan manifes",
    ruleEn: "Package count must match manifest",
    summaryId: "Draft PIB mencatat 480 karton (−20 karton) dibanding manifes B/L, Invoice, dan Packing List (500 karton).",
    summaryEn: "Draft PIB declares 480 cartons (−20 cartons) against B/L, Invoice, and Packing List (500 cartons).",
    actionId: "Minta koreksi Draft PIB dari tim dokumentasi agar sesuai dengan manifes pengangkutan.",
    actionEn: "Request corrected Draft PIB from documentation team to match transport manifest.",
    recipientId: "Tim Dokumen PPJK (Internal)",
    recipientEn: "Internal PPJK Documentation Team",
    letterSubjectId: "Perbaikan Internal Draft PIB — B/L MAEU123456789 (Jumlah Kemasan)",
    letterSubjectEn: "Internal Revision Required: Draft PIB — B/L MAEU123456789 (Packages)",
    letterBodyId:
      "Yth. Tim Dokumen PPJK,\n\nDitemukan selisih jumlah kemasan pada Draft PIB:\n• Nilai di Draft PIB: 480 CTNS\n• Nilai rujukan B/L, Invoice & Packing List: 500 CTNS\n\nMohon perbarui jumlah kemasan di Draft PIB sebelum pengajuan.",
    letterBodyEn:
      "Dear Internal PPJK Team,\n\nA package count discrepancy was detected on the Draft PIB:\n• Current value on Draft PIB: 480 CTNS\n• Reference count across B/L, Invoice & Packing List: 500 CTNS\n\nPlease update the Draft PIB prior to filing.",
  },
  {
    key: "consignee",
    fieldId: "Importir / Consignee",
    fieldEn: "Importer / Consignee",
    invoice: "PT MAJU JAYA INDONESIA",
    packing: "PT MAJU JAYA INDONESIA",
    bl: "PT. MAJU JAYA INDONESIA",
    pib: "PT MAJU JAYA INDONESIA",
    badCol: null,
    minorCol: "bl",
    severity: "MINOR",
    ruleId: "Perbedaan tanda baca saja (normalisasi entitas cocok)",
    ruleEn: "Punctuation only (normalized legal entity matches)",
    summaryId: "Hanya perbedaan tanda titik (“PT.” vs “PT”). Tidak dinaikkan menjadi temuan kritis.",
    summaryEn: "Punctuation difference only (“PT.” vs “PT”). Not escalated as a critical discrepancy.",
    actionId: "Tidak perlu revisi dokumen — cukup dicatat saat tinjauan rutin.",
    actionEn: "No document revision needed — safe to acknowledge during routine review.",
    recipientId: "Tidak perlu surat koreksi",
    recipientEn: "No correction letter required",
    letterSubjectId: "Tidak diperlukan surat koreksi (Perbedaan format ringan)",
    letterSubjectEn: "No correction letter needed (Formatting difference only)",
    letterBodyId:
      "Normalisasi entitas hukum mengonfirmasi bahwa 'PT. MAJU JAYA INDONESIA' dan 'PT MAJU JAYA INDONESIA' merujuk pada entitas yang sama.",
    letterBodyEn:
      "Legal entity normalization confirmed 'PT. MAJU JAYA INDONESIA' and 'PT MAJU JAYA INDONESIA' refer to the same entity.",
  },
];

const FAQS = [
  {
    qId: "Apakah JalurHijau mengirim dokumen langsung ke CEISA?",
    qEn: "Does JalurHijau submit documents directly to CEISA?",
    aId: "Tidak. JalurHijau adalah asisten verifikasi kualitas dokumen pra-pengajuan yang independen. Tim Anda tetap melakukan pengajuan resmi melalui CEISA.",
    aEn: "No. JalurHijau is an independent pre-submission document quality assurance assistant. Your team proceeds with official filing through CEISA.",
  },
  {
    qId: "Apakah JalurHijau menetapkan HS Code yang benar?",
    qEn: "Does JalurHijau determine the correct HS Code?",
    aId: "Tidak. Sistem memeriksa konsistensi digit HS Code antar dokumen yang berlaku. Penetapan klasifikasi resmi tetap menjadi kewenangan Ahli Kepabeanan / otoritas terkait.",
    aEn: "No. It checks consistency of HS Code digits across applicable documents. Official tariff classification must be verified by an authorized customs specialist.",
  },
  {
    qId: "Bagaimana angka Rupiah at Risk dihitung?",
    qEn: "How is Rupiah at Risk calculated?",
    aId: "Dihitung secara deterministik dari asumsi yang bisa Anda ubah sendiri (durasi revisi, tarif demurrage/hari per kontainer, biaya revisi dokumen, dan eksposur administratif indikatif). Ini adalah indikator perencanaan, bukan denda resmi bea cukai.",
    aEn: "It is calculated deterministically from editable assumptions (revision lead days, daily container port cost, per-document revision cost, and indicative administrative exposure). It is a planning indicator, not an official penalty.",
  },
  {
    qId: "Apakah JalurHijau menggantikan PPJK atau document checker?",
    qEn: "Does it replace a customs broker or document checker?",
    aId: "Tidak. JalurHijau mengotomatiskan pengecekan berulang lintas PDF agar supervisor dan senior checker bisa fokus memverifikasi temuan kritis. Keputusan akhir tetap di tangan manusia.",
    aEn: "No. It automates repetitive cross-PDF comparisons so supervisors and senior checkers can prioritize critical findings. Final decisions remain with human reviewers.",
  },
  {
    qId: "Apakah dokumen PDF yang diunggah disimpan di server?",
    qEn: "Are uploaded PDF documents stored on the server?",
    aId: "PDF diproses langsung di memori server tanpa penyimpanan file permanen, dan riwayat audit hanya disimpan di browser Anda. Saat ekstraksi AI cloud aktif, kebijakan pemrosesan API penyedia AI tetap berlaku — untuk kebutuhan privasi penuh, arsitektur ini dirancang mendukung integrasi private inference (Netra Runtime).",
    aEn: "PDFs are processed in server memory without permanent file storage, and audit history stays in your browser. When cloud AI extraction is active, the external AI provider's API terms apply — for stricter privacy, the architecture is designed for private inference integration (Netra Runtime).",
  },
];

export function LandingPage() {
  const { t } = useT();
  const [selectedKey, setSelectedKey] = useState<RowKey>("gross");
  const [previewTab, setPreviewTab] = useState<PreviewTab>("matrix");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const selected = PREVIEW_ROWS.find((r) => r.key === selectedKey) ?? PREVIEW_ROWS[0];

  return (
    <div className="min-h-screen bg-white text-[#10211B]">
      {/* Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E5EEE9] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Link href="/">
            <JalurHijauLogo size={28} />
          </Link>

          <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-[#4C6158] md:flex">
            <a href="#preview" className="transition-colors hover:text-[#0B3327]">
              {t("Preview Produk", "Product Preview")}
            </a>
            <a href="#problem" className="transition-colors hover:text-[#0B3327]">
              {t("Mengapa Penting", "Why It Matters")}
            </a>
            <a href="#method" className="transition-colors hover:text-[#0B3327]">
              {t("Cara Kerja", "How It Works")}
            </a>
            <a href="#faq" className="transition-colors hover:text-[#0B3327]">
              FAQ
            </a>
            <Link href="/overview" className="transition-colors hover:text-[#0B3327]">
              {t("Dashboard", "Dashboard")}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <LangToggle />
            <Link
              href="/workspace?demo=1"
              className="hidden rounded-lg bg-[#0B3327] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#08241C] sm:inline-flex sm:items-center sm:gap-1.5"
            >
              {t("Coba Demo", "Try Demo")}
              <ArrowRight className="h-3.5 w-3.5 text-[#10A86B]" />
            </Link>
          </div>
        </div>
      </header>

      {/* Section 1 — Hero: Business Urgency + Live Interactive Showcase */}
      <section className="relative overflow-hidden border-b border-[#E5EEE9]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#E7F0EB_1px,transparent_1px),linear-gradient(to_bottom,#E7F0EB_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_55%,transparent_100%)] opacity-55"
        />

        <div className="relative mx-auto max-w-6xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B251D] sm:text-[52px]">
              {t(
                "Tangkap kesalahan dokumen impor sebelum menjadi keterlambatan yang mahal.",
                "Catch import document errors before they become costly delays.",
              )}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-[1.65] text-[#4A6057] sm:text-[17.5px]">
              {t(
                "JalurHijau membantu importir, PPJK, dan supervisor dokumentasi memeriksa konsistensi Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB dalam satu alur kerja — dengan ekstraksi AI, validasi deterministik, dan temuan berbasis bukti halaman.",
                "JalurHijau helps importers, customs brokers, and documentation supervisors cross-check Commercial Invoices, Packing Lists, Bills of Lading, and Draft PIBs in one workflow — combining AI extraction, deterministic validation, and page-level evidence.",
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/workspace?demo=1"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B3327] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_24px_-8px_rgba(11,51,39,0.45)] transition-all hover:bg-[#08241C]"
              >
                <Sparkles className="h-4 w-4 text-[#10A86B]" />
                {t("Coba Demo Interaktif", "Try Interactive Demo")}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/workspace"
                className="inline-flex items-center gap-2 rounded-xl border border-[#CAD9D1] bg-white px-6 py-3.5 text-[14px] font-semibold text-[#0B3327] transition-colors hover:border-[#0B3327] hover:bg-[#F4FAF7]"
              >
                {t("Audit Dokumen Anda", "Audit Your Documents")}
              </Link>
            </div>

            <p className="mt-4 text-[12.5px] font-medium text-[#52665E]">
              {t(
                "AI mengekstrak data. Aturan deterministik memverifikasi angka. Tim Anda mengambil keputusan akhir.",
                "AI extracts the data. Deterministic rules verify the numbers. Your team makes the final decision.",
              )}
            </p>
          </div>

          {/* Interactive Product Showcase Window */}
          <div
            id="preview"
            className="mt-11 overflow-hidden rounded-2xl border border-[#CFE0D7] bg-white shadow-[0_24px_60px_-24px_rgba(11,51,39,0.18)]"
          >
            {/* Window header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3ECE7] bg-[#F7FBF9] px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CFDDD6]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CFDDD6]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CFDDD6]" />
                </div>
                <span className="font-mono text-[12px] font-medium text-[#4C6158]">
                  B/L MAEU123456789 · PT Maju Jaya Indonesia
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex rounded-lg border border-[#D4E2DA] bg-white p-0.5 text-[12px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("matrix")}
                    className={`rounded-md px-3 py-1 transition-colors ${
                      previewTab === "matrix"
                        ? "bg-[#0B3327] text-white"
                        : "text-[#4C6158] hover:text-[#0B3327]"
                    }`}
                  >
                    {t("Matriks Audit", "Audit Matrix")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("letter")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 transition-colors ${
                      previewTab === "letter"
                        ? "bg-[#0B3327] text-white"
                        : "text-[#4C6158] hover:text-[#0B3327]"
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {t("Draf Surat Koreksi", "Correction Letter")}
                  </button>
                </div>

                <span className="rounded-md border border-[#F0C7C7] bg-[#FCEEEE] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#A82727]">
                  {t("PERLU TINDAKAN · 3 KRITIS", "ACTION REQUIRED · 3 CRITICAL")}
                </span>
              </div>
            </div>

            <div className="grid lg:grid-cols-12">
              {/* Left 8 cols: Interactive Matrix OR Live Letter */}
              <div className="min-w-0 bg-white lg:col-span-8 lg:border-r lg:border-[#E3ECE7]">
                {previewTab === "matrix" ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[580px] border-collapse text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#E6EDE9] bg-[#FAFDFB] text-[11.5px] font-semibold text-[#52665E]">
                          <th className="px-4 py-3">{t("Bidang", "Field")}</th>
                          <th className="px-3 py-3">Invoice</th>
                          <th className="px-3 py-3">Packing List</th>
                          <th className="px-3 py-3">B/L</th>
                          <th className="px-3 py-3">Draft PIB</th>
                          <th className="px-3 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF4F0]">
                        {PREVIEW_ROWS.map((row) => {
                          const active = row.key === selected.key;
                          return (
                            <tr
                              key={row.key}
                              onClick={() => setSelectedKey(row.key)}
                              className={`cursor-pointer transition-colors ${
                                active ? "bg-[#EDF8F2]" : "hover:bg-[#F7FAF8]"
                              }`}
                            >
                              <td className="px-4 py-3.5 font-semibold text-[#10211B]">
                                {t(row.fieldId, row.fieldEn)}
                              </td>
                              <td className="px-3 py-3.5 font-mono text-[12px] text-[#354B43]">
                                {row.invoice}
                              </td>
                              <td className="px-3 py-3.5 font-mono text-[12px] text-[#354B43]">
                                {row.packing}
                              </td>
                              <td
                                className={`px-3 py-3.5 font-mono text-[12px] ${
                                  row.badCol === "bl"
                                    ? "bg-[#FCEEEE]/85 font-semibold text-[#A82727]"
                                    : row.minorCol === "bl"
                                      ? "bg-[#FDF6E7]/85 text-[#8E560C]"
                                      : "text-[#354B43]"
                                }`}
                              >
                                {row.bl}
                              </td>
                              <td
                                className={`px-3 py-3.5 font-mono text-[12px] ${
                                  row.badCol === "pib"
                                    ? "bg-[#FCEEEE]/85 font-semibold text-[#A82727]"
                                    : "text-[#354B43]"
                                }`}
                              >
                                {row.pib}
                              </td>
                              <td className="px-3 py-3.5">
                                {row.severity === "CRITICAL" ? (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FCEEEE] px-2 py-0.5 text-[11px] font-semibold text-[#A82727]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#CF3E3E]" />
                                    {t("Kritis", "Critical")} {row.delta ? `(${row.delta})` : ""}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FDF6E7] px-2 py-0.5 text-[11px] font-semibold text-[#8E560C]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#D99A28]" />
                                    Minor
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF3F0] pb-3">
                      <div>
                        <div className="text-[11.5px] font-medium text-[#6D7F78]">
                          {t("Kepada:", "To:")}{" "}
                          <span className="font-semibold text-[#10211B]">
                            {t(selected.recipientId, selected.recipientEn)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[13.5px] font-semibold text-[#0B3327]">
                          {t(selected.letterSubjectId, selected.letterSubjectEn)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewTab("matrix")}
                        className="text-[12px] font-semibold text-[#10A86B] hover:underline"
                      >
                        {t("Kembali ke matriks", "Back to matrix")}
                      </button>
                    </div>
                    <pre className="mt-3.5 whitespace-pre-wrap rounded-xl border border-[#E3ECE7] bg-[#FAFDFB] p-4 font-mono text-[12.5px] leading-relaxed text-[#253B33]">
                      {t(selected.letterBodyId, selected.letterBodyEn)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Right 4 cols: Rule + Action + Transparent Risk Breakdown */}
              <div className="flex flex-col justify-between bg-[#FAFDFB] p-5 lg:col-span-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold text-[#10211B]">
                      {t(selected.fieldId, selected.fieldEn)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF8F2] px-2 py-0.5 text-[11px] font-semibold text-[#10A86B]">
                      <FileText className="h-3 w-3" />
                      {t("Hal. 1", "Page 1")}
                    </span>
                  </div>

                  <p className="text-[12.5px] leading-relaxed text-[#4C6158]">
                    {t(selected.summaryId, selected.summaryEn)}
                  </p>

                  <div className="rounded-lg border border-[#E3ECE7] bg-white p-3 text-[11.5px]">
                    <div className="font-semibold text-[#0B3327]">{t("Aturan & Tindakan", "Rule & Suggested Action")}</div>
                    <div className="mt-1 text-[#6D7F78]">{t(selected.ruleId, selected.ruleEn)}</div>
                    <div className="mt-1.5 font-medium text-[#10211B]">{t(selected.actionId, selected.actionEn)}</div>
                  </div>
                </div>

                {/* Transparent Rupiah at Risk breakdown (never an unexplained number) */}
                <div className="mt-5 border-t border-[#E3ECE7] pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] font-semibold text-[#4C6158]">
                      {t("Rupiah at Risk (Indikatif)", "Indicative Rupiah at Risk")}
                    </span>
                    <span className="font-mono text-[18px] font-bold text-[#0B3327] tabular-nums">
                      Rp19.750.000
                    </span>
                  </div>
                  <dl className="mt-2 space-y-1 text-[11px] text-[#52665E]">
                    <div className="flex justify-between">
                      <dt>{t("Keterlambatan (3 hari × Rp2,5jt)", "Delay exposure (3d × Rp2.5M)")}</dt>
                      <dd className="font-mono tabular-nums">Rp7.500.000</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>{t("Revisi B/L + Draft PIB", "B/L + Draft PIB revision")}</dt>
                      <dd className="font-mono tabular-nums">Rp2.250.000</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>{t("Eksposur administratif (2 temuan PIB)", "Admin exposure (2 PIB findings)")}</dt>
                      <dd className="font-mono tabular-nums">Rp10.000.000</dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTab(previewTab === "matrix" ? "letter" : "matrix")}
                      className="flex-1 rounded-lg border border-[#C6D8CF] bg-white px-3 py-2 text-[12px] font-semibold text-[#0B3327] transition-colors hover:bg-[#EDF8F2]"
                    >
                      {previewTab === "matrix"
                        ? t("Lihat Surat", "View Letter")
                        : t("Lihat Matriks", "View Matrix")}
                    </button>
                    <Link
                      href="/workspace?demo=1"
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#0B3327] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#08241C]"
                    >
                      {t("Coba Live", "Run Live")}
                      <ArrowRight className="h-3.5 w-3.5 text-[#10A86B]" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — The Business Problem (Senior Checker Bottleneck) */}
      <section id="problem" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-[#0B251D] sm:text-[32px]">
              {t(
                "Tantangannya bukan sekadar menyusun PIB — melainkan memastikan akurasinya sebelum dikirim.",
                "The challenge isn't preparing the PIB — it's verifying its accuracy before filing.",
              )}
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-[#4A6057]">
              {t(
                "Di tim impor yang sibuk, senior checker dan supervisor sering menjadi pos pemeriksaan terakhir untuk puluhan set dokumen pengiriman setiap minggu. Membandingkan angka satu per satu lintas 4 PDF menyita waktu dan tetap rawan selisih terlewat.",
                "For busy import teams, senior checkers and supervisors often act as the final checkpoint across dozens of shipments. Manually comparing figures across four PDFs takes time and leaves room for discrepancies to slip through.",
              )}
            </p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#4A6057]">
              {t(
                "Selisih pada HS Code, berat kotor, atau jumlah kemasan dapat memicu revisi dokumen, tambahan pekerjaan administrasi, dan potensi keterlambatan pengeluaran kargo hingga terkena biaya demurrage.",
                "A mismatch in HS Code, gross weight, or package count can trigger document corrections, extra administrative work, and cargo release delays that extend past container free time.",
              )}
            </p>
          </div>

          {/* 4 Documents Grid */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                num: "01",
                title: "Commercial Invoice",
                desc: t(
                  "Memeriksa nilai transaksi, mata uang, Incoterm, identitas importir, dan referensi pengiriman.",
                  "Verify declared value, currency, Incoterm, buyer/importer details, and shipment references.",
                ),
              },
              {
                num: "02",
                title: "Packing List",
                desc: t(
                  "Mencocokkan jumlah kemasan, berat kotor (gross weight), berat bersih (net weight), dan kode HS.",
                  "Check package quantities, gross weight, net weight, and HS classification references.",
                ),
              },
              {
                num: "03",
                title: "Bill of Lading",
                desc: t(
                  "Memvalidasi nomor B/L, nama consignee, jumlah karton, serta berat kotor manifes pengangkutan.",
                  "Validate B/L reference, consignee details, carton count, and carrier gross weight.",
                ),
              },
              {
                num: "04",
                title: "Draft PIB (BC 2.0)",
                desc: t(
                  "Menguji seluruh bidang pemberitahuan terhadap dokumen pendukung sebelum diajukan ke CEISA.",
                  "Cross-check declaration fields against supporting documents before CEISA submission.",
                ),
              },
            ].map((doc) => (
              <div
                key={doc.num}
                className="rounded-xl border border-[#DCE6E0] bg-[#FAFDFB] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#0B3327]">
                    <FileCheck2 className="h-4 w-4 text-[#10A86B]" />
                    {doc.title}
                  </span>
                  <span className="font-mono text-[11.5px] font-semibold text-[#6D7F78]">{doc.num}</span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#4C6158]">{doc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — Deep Forest Contrast Band: How It Works + Trust */}
      <section id="method" className="bg-[#0B3327] text-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[34px]">
                {t(
                  "Dibangun untuk akurasi, transparansi, dan akuntabilitas manusia.",
                  "Built for accuracy, transparency, and human accountability.",
                )}
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-emerald-100/80">
                {t(
                  "JalurHijau adalah lapisan Audit Konsistensi Dokumen — bukan kotak hitam AI. Setiap temuan dapat ditelusuri sampai halaman PDF aslinya dan selalu diselesaikan oleh operator Anda.",
                  "JalurHijau is a Document Consistency Audit layer — not an AI black box. Every finding traces back to its source PDF page and remains under human review.",
                )}
              </p>

              <div className="mt-7 space-y-3.5 text-[13.5px] text-emerald-100/90">
                <div className="flex items-start gap-3">
                  <Scale className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#10A86B]" />
                  <span>
                    {t(
                      "Validasi sadar PIB: tidak membandingkan nilai FOB dengan CIF secara keliru dan menghormati sumber rujukan tiap bidang.",
                      "PIB-aware validation: refuses false FOB vs CIF comparisons and respects each field's authoritative source.",
                    )}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#10A86B]" />
                  <span>
                    {t(
                      "Pemrosesan minim retensi di memori server, serta arsitektur yang dirancang untuk integrasi private inference (Netra Runtime — integrasi menyusul).",
                      "Memory-first processing without server file storage, plus an architecture designed for private inference integration (Netra Runtime pending).",
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-white/12 bg-white/6 p-6">
                <div className="text-[12.5px] font-semibold text-[#6EE7B7]">
                  {t("01 · Ekstraksi Dokumen (AI)", "01 · Document Extraction (AI)")}
                </div>
                <ul className="mt-4 space-y-3 text-[13.5px] text-emerald-50/90">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10A86B]" />
                    <span>{t("Membaca format PDF beragam dari tiap supplier & pelayaran", "Reads varied PDF formats across suppliers and carriers")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10A86B]" />
                    <span>{t("Menyimpan nilai mentah, nomor halaman & skor keyakinan", "Preserves raw values, page references, and confidence scores")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10A86B]" />
                    <span>{t("Data kurang jelas ditandai Perlu Tinjauan — tidak dikarang", "Uncertain values flagged for human review — never invented")}</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#10A86B]/35 bg-[#10A86B]/12 p-6">
                <div className="text-[12.5px] font-semibold text-[#6EE7B7]">
                  {t("02 · Audit Konsistensi Deterministik", "02 · Deterministic Consistency Audit")}
                </div>
                <ul className="mt-4 space-y-3 text-[13.5px] text-emerald-50/95">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                    <span>{t("Toleransi berat ±0,5%, jumlah karton, dan presisi digit HS Code", "±0.5% weight tolerance, package counts, and exact HS digits")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                    <span>{t("Normalisasi badan hukum (PT. vs PT → Minor, bukan alarm palsu)", "Legal entity normalization (PT. vs PT → Minor, no false alarms)")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                    <span>{t("Estimasi indikatif Rupiah at Risk + Surat Koreksi + Verifikasi Operator", "Indicative Rupiah at Risk + Correction Letters + Operator Sign-off")}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 — Who It's Built For + FAQ */}
      <section className="border-b border-[#E5EEE9] bg-[#F7FAF8]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#0B251D] sm:text-[28px]">
            {t(
              "Dirancang untuk tim yang bertanggung jawab atas ketepatan pengiriman.",
              "Designed for the teams responsible for getting shipments right.",
            )}
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ClipboardCheck,
                title: t("PPJK & Customs Broker", "Customs Brokers & PPJK"),
                desc: t(
                  "Membantu checker dan supervisor melakukan verifikasi pra-pengajuan yang konsisten.",
                  "Support document checkers and supervisors with consistent pre-submission checks.",
                ),
              },
              {
                icon: Building2,
                title: t("Importir & Tim Exim", "Importers & Exim Teams"),
                desc: t(
                  "Lapisan kontrol independen atas Draft PIB sebelum menyetujui pengajuan resmi.",
                  "Independent quality review of Draft PIBs before approving official filing.",
                ),
              },
              {
                icon: Ship,
                title: "Freight Forwarders",
                desc: t(
                  "Mendeteksi selisih B/L dan Packing List lebih awal sebelum kapal tiba.",
                  "Spot B/L and Packing List conflicts earlier and coordinate amendments faster.",
                ),
              },
              {
                icon: Users,
                title: t("Supervisor Dokumentasi", "Documentation Supervisors"),
                desc: t(
                  "Memprioritaskan temuan kritis tanpa harus memeriksa ulang setiap baris PDF.",
                  "Prioritize critical findings instead of manually checking every field in every PDF.",
                ),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-[#DCE6E0] bg-white p-5">
                  <Icon className="h-5 w-5 text-[#10A86B]" />
                  <h3 className="mt-3 text-[14.5px] font-bold text-[#0B3327]">{item.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#4C6158]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5 — FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <h2 className="text-center text-[24px] font-bold tracking-[-0.02em] text-[#0B251D] sm:text-[28px]">
          {t("Pertanyaan yang Sering Diajukan", "Frequently Asked Questions")}
        </h2>

        <div className="mt-8 divide-y divide-[#E3ECE7] rounded-2xl border border-[#DCE6E0] bg-white">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[14px] font-semibold text-[#10211B] hover:bg-[#FAFDFB]"
                >
                  <span>{t(item.qId, item.qEn)}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#52665E] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-[13.5px] leading-relaxed text-[#4C6158]">
                    {t(item.aId, item.aEn)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Closing CTA & Honest Footer */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#CFE0D7] bg-[#F4FAF7] px-6 py-10 sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-xl">
            <h2 className="text-[24px] font-bold tracking-tight text-[#0B3327] sm:text-[28px]">
              {t("Periksa sebelum dikirim. Cegah sebelum terlambat.", "Check before you submit. Prevent before it costs you.")}
            </h2>
            <p className="mt-2 text-[14.5px] text-[#4C6158]">
              {t(
                "Satu pengiriman. Empat dokumen. Cara lebih jelas untuk memverifikasinya — coba 3 skenario pengiriman atau unggah PDF Anda sendiri.",
                "One shipment. Four documents. A clearer way to verify them — try 3 realistic scenarios or upload your own PDFs.",
              )}
            </p>
          </div>
          <Link
            href="/workspace?demo=1"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0B3327] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#08241C]"
          >
            {t("Mulai Audit Sekarang", "Start Your Audit")}
            <ArrowRight className="h-4 w-4 text-[#10A86B]" />
          </Link>
        </div>

        <footer className="mt-10 flex flex-col justify-between gap-4 border-t border-[#E6EDE9] pt-6 text-[12px] text-[#6D7F78] sm:flex-row sm:items-center">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B3327]" />
            <p>
              <strong>JalurHijau</strong> —{" "}
              {t(
                "Asisten verifikasi kualitas dokumen pra-pengajuan yang independen. Tidak menggantikan CEISA, tidak menetapkan klasifikasi HS Code resmi, tidak menentukan jalur kepabeanan, dan tidak menjamin persetujuan kepabeanan.",
                "An independent pre-submission document quality assurance assistant. It does not replace CEISA, provide official HS Code classification, determine customs channels, or guarantee customs clearance.",
              )}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-5 font-medium">
            <Link href="/overview" className="hover:text-[#0B3327]">
              {t("Dashboard", "Dashboard")}
            </Link>
            <Link href="/workspace" className="hover:text-[#0B3327]">
              {t("Audit Baru", "New Audit")}
            </Link>
            <Link href="/status" className="hover:text-[#0B3327]">
              {t("Status Sistem", "System")}
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
