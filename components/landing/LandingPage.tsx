"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight, FileText, Mail, Check, AlertCircle } from "lucide-react";
import { useT } from "@/lib/i18n";
import { LangToggle } from "@/components/ui/LangToggle";

type RowKey = "gross" | "hs" | "pkgs" | "consignee";

interface PreviewRow {
  key: RowKey;
  field: string;
  invoice: string;
  packing: string;
  bl: string;
  pib: string;
  badCol: "bl" | "pib" | null;
  minorCol?: "bl";
  severity: "CRITICAL" | "MINOR";
  delta?: string;
  summaryId: string;
  summaryEn: string;
  recipientId: string;
  recipientEn: string;
}

const PREVIEW_ROWS: PreviewRow[] = [
  {
    key: "gross",
    field: "Gross Weight",
    invoice: "12,500 KG",
    packing: "12,500 KG",
    bl: "12,800 KG",
    pib: "12,500 KG",
    badCol: "bl",
    severity: "CRITICAL",
    delta: "+2.40%",
    summaryId: "Berat kotor pada Bill of Lading lebih tinggi +300 KG (+2,40%), melewati toleransi deterministik ±0,5%.",
    summaryEn: "Bill of Lading gross weight is +300 KG (+2.40%) higher, exceeding the deterministic ±0.5% tolerance.",
    recipientId: "Pelayaran / Forwarder — Tim Dokumen",
    recipientEn: "Shipping Line / Forwarder — Documentation",
  },
  {
    key: "hs",
    field: "HS Code",
    invoice: "8471.30.10",
    packing: "8471.30.10",
    bl: "—",
    pib: "8471.30.90",
    badCol: "pib",
    severity: "CRITICAL",
    summaryId: "Sub-pos tarif pada Draft PIB berbeda digit terakhir dari Commercial Invoice & Packing List.",
    summaryEn: "Draft PIB tariff sub-heading differs from Commercial Invoice & Packing List.",
    recipientId: "Tim Dokumen PPJK (Internal)",
    recipientEn: "Internal PPJK Documentation Team",
  },
  {
    key: "pkgs",
    field: "Total Packages",
    invoice: "500 CTNS",
    packing: "500 CTNS",
    bl: "500 CTNS",
    pib: "480 CTNS",
    badCol: "pib",
    severity: "CRITICAL",
    delta: "−20 pkgs",
    summaryId: "Draft PIB mencatat 480 karton (−20 karton) dibanding manifes B/L dan Packing List.",
    summaryEn: "Draft PIB declares 480 cartons (−20 cartons) against B/L manifest and Packing List.",
    recipientId: "Tim Dokumen PPJK (Internal)",
    recipientEn: "Internal PPJK Documentation Team",
  },
  {
    key: "consignee",
    field: "Importer / Consignee",
    invoice: "PT MAJU JAYA INDONESIA",
    packing: "PT MAJU JAYA INDONESIA",
    bl: "PT. MAJU JAYA INDONESIA",
    pib: "PT MAJU JAYA INDONESIA",
    badCol: null,
    minorCol: "bl",
    severity: "MINOR",
    summaryId: "Hanya perbedaan tanda titik (“PT.” vs “PT”). Tidak dinaikkan menjadi alarm kritis.",
    summaryEn: "Punctuation difference only (“PT.” vs “PT”). Not falsely escalated to critical.",
    recipientId: "Tidak perlu surat koreksi",
    recipientEn: "No correction letter required",
  },
];

export function LandingPage() {
  const { t } = useT();
  const [selectedKey, setSelectedKey] = useState<RowKey>("gross");
  const selected = PREVIEW_ROWS.find((r) => r.key === selectedKey) ?? PREVIEW_ROWS[0];

  return (
    <div className="min-h-screen bg-white text-[#10211B]">
      {/* Minimal Crisp Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6EDE9] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F3D2E] text-[#34D399]">
              <ShieldCheck className="h-4 w-4" strokeWidth={2.3} />
            </span>
            <span className="text-[15.5px] font-bold tracking-tight text-[#0F3D2E]">JalurHijau</span>
          </Link>

          <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-[#52665E] md:flex">
            <a href="#preview" className="transition-colors hover:text-[#0F3D2E]">
              {t("Produk", "Product")}
            </a>
            <a href="#method" className="transition-colors hover:text-[#0F3D2E]">
              {t("Cara Kerja", "Methodology")}
            </a>
            <Link href="/overview" className="transition-colors hover:text-[#0F3D2E]">
              {t("Dashboard", "Dashboard")}
            </Link>
            <Link href="/status" className="transition-colors hover:text-[#0F3D2E]">
              {t("Status Mesin", "Engine")}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <LangToggle />
            <Link
              href="/workspace?demo=1"
              className="hidden rounded-lg bg-[#0F3D2E] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0A2B20] sm:inline-flex sm:items-center sm:gap-1.5"
            >
              {t("Coba Demo", "Try Demo")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — Clean Light Canvas, Editorial Typography */}
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
        <div className="max-w-3xl">
          <h1 className="text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0F241D] sm:text-[54px]">
            {t(
              "Audit empat dokumen impor sebelum masuk CEISA.",
              "Audit four import documents before filing to CEISA.",
            )}
          </h1>

          <p className="mt-5 max-w-2xl text-[16px] leading-[1.6] text-[#4C6158] sm:text-[18px]">
            {t(
              "JalurHijau memeriksa konsistensi Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB secara otomatis. AI mengekstrak data; aturan deterministik menguji angka, menghitung eksposur biaya, dan menyusun surat koreksi.",
              "JalurHijau cross-checks Commercial Invoice, Packing List, Bill of Lading, and Draft PIB automatically. AI extracts structured fields; deterministic rules verify the numbers, estimate cost exposure, and draft correction letters.",
            )}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/workspace?demo=1"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F3D2E] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0A2B20]"
            >
              {t("Coba Demo 4 PDF Instan", "Run 4-PDF Instant Demo")}
              <ArrowRight className="h-4 w-4 text-[#34D399]" />
            </Link>
            <Link
              href="/workspace"
              className="inline-flex items-center gap-2 rounded-lg border border-[#CFDCD5] bg-white px-5 py-3 text-[14px] font-semibold text-[#10211B] transition-colors hover:border-[#0F3D2E] hover:bg-[#F5FAF7]"
            >
              {t("Upload Dokumen Sendiri", "Upload Your Own PDFs")}
            </Link>
          </div>
        </div>

        {/* Interactive Product Frame — The Memorable Centerpiece */}
        <div id="preview" className="mt-12 overflow-hidden rounded-2xl border border-[#D8E5DE] bg-[#FAFDFB] shadow-[0_12px_40px_-16px_rgba(15,61,46,0.12)]">
          {/* Window chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3ECE7] bg-white px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DCE6E0]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#DCE6E0]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#DCE6E0]" />
              </div>
              <span className="font-mono text-[12px] text-[#52665E]">
                audit / B/L MAEU123456789 · PT Maju Jaya Indonesia
              </span>
            </div>

            <div className="flex items-center gap-3 text-[12px]">
              <span className="hidden text-[#52665E] sm:inline">
                {t("Klik baris untuk melihat bukti temuan", "Click any row to inspect evidence")}
              </span>
              <span className="rounded border border-[#F0C7C7] bg-[#FCEEEE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#A82727]">
                ACTION REQUIRED · 3 CRITICAL
              </span>
            </div>
          </div>

          {/* Interactive Matrix + Live Detail Strip */}
          <div className="grid lg:grid-cols-12">
            <div className="min-w-0 overflow-x-auto bg-white lg:col-span-8 lg:border-r lg:border-[#E3ECE7]">
              <table className="w-full min-w-[580px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E6EDE9] bg-[#F7FAF8] text-[11.5px] font-semibold text-[#52665E]">
                    <th className="px-4 py-2.5">{t("Bidang", "Field")}</th>
                    <th className="px-3 py-2.5">Invoice</th>
                    <th className="px-3 py-2.5">Packing List</th>
                    <th className="px-3 py-2.5">B/L</th>
                    <th className="px-3 py-2.5">Draft PIB</th>
                    <th className="px-3 py-2.5">Status</th>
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
                        <td className="px-4 py-3 font-medium text-[#10211B]">{row.field}</td>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#354B43]">{row.invoice}</td>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#354B43]">{row.packing}</td>
                        <td
                          className={`px-3 py-3 font-mono text-[12px] ${
                            row.badCol === "bl"
                              ? "bg-[#FCEEEE]/80 font-semibold text-[#A82727]"
                              : row.minorCol === "bl"
                                ? "bg-[#FDF6E7]/80 text-[#8E560C]"
                                : "text-[#354B43]"
                          }`}
                        >
                          {row.bl}
                        </td>
                        <td
                          className={`px-3 py-3 font-mono text-[12px] ${
                            row.badCol === "pib"
                              ? "bg-[#FCEEEE]/80 font-semibold text-[#A82727]"
                              : "text-[#354B43]"
                          }`}
                        >
                          {row.pib}
                        </td>
                        <td className="px-3 py-3">
                          {row.severity === "CRITICAL" ? (
                            <span className="inline-flex items-center gap-1 rounded bg-[#FCEEEE] px-2 py-0.5 text-[11px] font-semibold text-[#A82727]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#CF3E3E]" />
                              Critical {row.delta ? `(${row.delta})` : ""}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-[#FDF6E7] px-2 py-0.5 text-[11px] font-semibold text-[#8E560C]">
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

            {/* Right Evidence & Risk Summary */}
            <div className="flex flex-col justify-between bg-[#FAFDFB] p-5 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[#10211B]">{selected.field}</span>
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#12805A]">
                    <FileText className="h-3.5 w-3.5" />
                    Page 1
                  </span>
                </div>

                <p className="mt-2 text-[12.5px] leading-relaxed text-[#4C6158]">
                  {t(selected.summaryId, selected.summaryEn)}
                </p>

                <div className="mt-4 rounded-lg border border-[#E3ECE7] bg-white p-3 text-[12px]">
                  <div className="text-[#6D7F78]">{t("Pihak penerbit / koreksi", "Correction recipient")}</div>
                  <div className="mt-0.5 font-medium text-[#10211B]">
                    {t(selected.recipientId, selected.recipientEn)}
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-[#E3ECE7] pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-[12px] text-[#52665E]">
                    {t("Estimasi Rupiah at Risk", "Indicative Rupiah at Risk")}
                  </span>
                  <span className="font-mono text-[18px] font-bold text-[#0F3D2E] tabular-nums">
                    Rp19.750.000
                  </span>
                </div>
                <Link
                  href="/workspace?demo=1"
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F3D2E] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0A2B20]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#34D399]" />
                  {t("Buka Audit Lengkap & Surat Koreksi", "Open Full Audit & Correction Letter")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — Unboxed Editorial Value Flow */}
      <section id="method" className="border-t border-[#E6EDE9] bg-[#F7FAF8]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-xl">
            <h2 className="text-[26px] font-bold tracking-[-0.02em] text-[#0F241D] sm:text-[32px]">
              {t("AI membaca dokumen. Kode yang mengaudit angka.", "AI reads the PDFs. Deterministic code audits the math.")}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4C6158]">
              {t(
                "Dirancang untuk ketelitian operasional PPJK dan tim ekspor-impor — tanpa halusinasi angka dan tanpa kotak hitam.",
                "Built for customs brokerage accuracy — no LLM arithmetic hallucinations and no black-box verdicts.",
              )}
            </p>
          </div>

          <div className="mt-12 grid gap-10 border-t border-[#DCE6E0] pt-10 md:grid-cols-3">
            <div>
              <h3 className="text-[15.5px] font-semibold text-[#0F241D]">
                {t("Rekonsiliasi sadar aturan PIB", "PIB-aware cross-document rules")}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#4C6158]">
                {t(
                  "Mengerti dokumen mana yang wajib memuat tiap field, sumber rujukan otoritatifnya, dan menolak membandingkan nilai FOB dengan CIF secara keliru.",
                  "Knows which documents carry which fields, tracks authoritative sources, and never compares FOB against CIF values.",
                )}
              </p>
            </div>

            <div>
              <h3 className="text-[15.5px] font-semibold text-[#0F241D]">
                {t("Bukti halaman & kalkulator risiko terbuka", "Page citations & open risk formula")}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#4C6158]">
                {t(
                  "Setiap selisih menampilkan teks mentah, pratinjau PDF di halaman terkait, dan estimasi eksposur demurrage yang asumsinya bisa Anda ubah sendiri.",
                  "Every discrepancy links back to raw text, embedded PDF preview at the source page, and an editable demurrage exposure model.",
                )}
              </p>
            </div>

            <div>
              <h3 className="text-[15.5px] font-semibold text-[#0F241D]">
                {t("Siap Private Inference (Netra Runtime)", "Private inference ready (Netra Runtime)")}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#4C6158]">
                {t(
                  "Abstraksi provider mendukung Gemini API hari ini dan endpoint OpenAI-compatible Netra Runtime agar dokumen komersial sensitif tetap privat.",
                  "Provider abstraction supports Gemini API today and OpenAI-compatible Netra Runtime endpoints so confidential trade records stay private.",
                )}
              </p>
            </div>
          </div>

          {/* Clean architectural ledger */}
          <div className="mt-12 overflow-hidden rounded-xl border border-[#DCE6E0] bg-white">
            <div className="grid divide-y divide-[#E6EDE9] md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="p-6">
                <div className="text-[13px] font-semibold text-[#0F3D2E]">
                  {t("Tugas Lapisan AI (Ekstraksi)", "AI Layer Responsibility (Extraction)")}
                </div>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#4C6158]">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{t("Membaca tata letak PDF yang berbeda-beda dari tiap supplier & pelayaran", "Reads varied PDF layouts from different suppliers and carriers")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{t("Menghasilkan JSON tervalidasi Zod lengkap dengan halaman & confidence", "Outputs Zod-validated JSON with source page and confidence")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{t("Menandai field tidak jelas sebagai Needs Manual Review — tidak pernah mengarang", "Flags uncertain values as Needs Manual Review — never invents data")}</span>
                  </li>
                </ul>
              </div>

              <div className="p-6">
                <div className="text-[13px] font-semibold text-[#0F3D2E]">
                  {t("Tugas Mesin Deterministik (Audit)", "Deterministic Engine Responsibility (Audit)")}
                </div>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#4C6158]">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{t("Menghitung persentase selisih berat (±0,5%), jumlah kemasan, dan digit HS Code", "Computes exact weight variance (±0.5%), package counts, and HS digits")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{t("Membedakan beda format ringan (PT. vs PT → MINOR) dari konflik nyata (CRITICAL)", "Separates punctuation formatting (MINOR) from substantive conflicts (CRITICAL)")}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{t("Menghasilkan estimasi Rupiah at Risk dan draf Letter of Correction (EN/ID)", "Produces Rupiah at Risk estimates and editable EN/ID Correction Letters")}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Focused Closing CTA — Spending Deep Forest Boldness in One Place */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0F3D2E] px-6 py-10 text-white sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-xl">
            <h2 className="text-[24px] font-bold tracking-tight sm:text-[28px]">
              {t("Periksa sebelum dikirim. Cegah sebelum terlambat.", "Check before you submit. Prevent before it costs you.")}
            </h2>
            <p className="mt-2 text-[14.5px] text-emerald-100/80">
              {t(
                "Jalankan 4 PDF demo sintetis dalam satu klik atau unggah dokumen pengiriman Anda sendiri.",
                "Run four synthetic demo PDFs in one click or upload your own shipment documents.",
              )}
            </p>
          </div>
          <Link
            href="/workspace?demo=1"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#34D399] px-5 py-3 text-[14px] font-semibold text-[#07221B] transition-colors hover:bg-[#6EE7B7]"
          >
            {t("Mulai Audit Sekarang", "Start Audit Now")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Clean Footer */}
        <footer className="mt-10 flex flex-col justify-between gap-4 border-t border-[#E6EDE9] pt-6 text-[12px] text-[#6D7F78] sm:flex-row sm:items-center">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F3D2E]" />
            <p>
              <strong>JalurHijau</strong> —{" "}
              {t(
                "Alat bantu verifikasi dokumen pra-pengajuan. Bukan pengganti CEISA, bukan otoritas klasifikasi HS Code, dan tidak menjamin penetapan Jalur Hijau.",
                "Pre-submission document quality assurance assistant. Not a CEISA replacement, not an HS classification authority, and does not guarantee Green Channel clearance.",
              )}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-5 font-medium">
            <Link href="/overview" className="hover:text-[#0F3D2E]">
              {t("Dashboard", "Dashboard")}
            </Link>
            <Link href="/workspace" className="hover:text-[#0F3D2E]">
              {t("Audit Baru", "New Audit")}
            </Link>
            <Link href="/status" className="hover:text-[#0F3D2E]">
              {t("Status Mesin", "Engine")}
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
