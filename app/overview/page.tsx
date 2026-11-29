"use client";

import Link from "next/link";
import { ArrowRight, FilePlus2, Sparkles, Trash2, CheckCircle2, ShieldAlert } from "lucide-react";
import { deleteAudit, useAudits } from "@/lib/store/audits";
import { AuditStatusBadge } from "@/components/ui/SeverityBadge";
import { idr } from "@/lib/risk-engine";
import { useT } from "@/lib/i18n";

export default function OverviewPage() {
  const { t } = useT();
  const audits = useAudits();

  const handleDelete = (id: string) => {
    deleteAudit(id);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-7 sm:px-8">
      {/* Compact operational header */}
      <div className="flex flex-col gap-4 border-b border-[#DCE6E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold text-[#12805A]">
            {t("Ruang Kerja Kepatuhan Pra-PIB", "Pre-Submission Compliance Workspace")}
          </p>
          <h1 className="mt-1 text-[24px] font-bold tracking-tight text-[#13221D]">
            {t("Ringkasan Audit Dokumen", "Document Audit Overview")}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-[#4A5F57]">
            {t(
              "Verifikasi konsistensi Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB sebelum pengajuan ke CEISA.",
              "Verify Commercial Invoice, Packing List, Bill of Lading, and Draft PIB consistency before CEISA submission.",
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            href="/workspace?demo=1"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E322A] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#0E322A] hover:bg-[#EAF3EE]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
            {t("Demo 4 PDF", "4-PDF Demo")}
          </Link>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E322A] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#09241E]"
          >
            <FilePlus2 className="h-4 w-4" />
            {t("Mulai Audit Baru", "Start New Audit")}
          </Link>
        </div>
      </div>

      {/* Recent local audits */}
      <div className="rounded-xl border border-[#DCE6E0] bg-white">
        <div className="flex items-center justify-between border-b border-[#DCE6E0] px-4 py-3.5">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#13221D]">
              {t("Riwayat Audit (Browser Ini)", "Recent Audits (This Browser)")}
            </h2>
            <p className="text-[12px] text-[#6D7F78]">
              {t(
                "Tersimpan lokal di browser. File PDF tidak pernah disimpan permanen di server.",
                "Stored locally in browser storage. Uploaded PDFs are never persisted on the server.",
              )}
            </p>
          </div>
          <Link
            href="/workspace?demo=1"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#12805A] hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t("Coba Demo", "Try Demo")}
          </Link>
        </div>

        {audits.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#8CA39A]" />
            <p className="mt-2.5 text-[14.5px] font-semibold text-[#13221D]">
              {t("Belum ada audit yang dijalankan", "No audits run yet")}
            </p>
            <p className="mt-1 text-[13px] text-[#6D7F78]">
              {t(
                "Unggah 4 dokumen PDF atau muat paket pengiriman demo sintetis dalam satu klik.",
                "Upload four shipment PDFs or load the bundled synthetic demo shipment in one click.",
              )}
            </p>
            <Link
              href="/workspace?demo=1"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0E322A] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#09241E]"
            >
              {t("Buka Demo Pengiriman", "Open Demo Shipment")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#DCE6E0] bg-[#F5F8F6] text-[11.5px] font-semibold text-[#4A5F57]">
                  <th className="px-4 py-2.5">{t("Ref Audit", "Audit Ref")}</th>
                  <th className="px-3 py-2.5">{t("Nomor B/L", "B/L Reference")}</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">{t("Temuan", "Discrepancies")}</th>
                  <th className="px-3 py-2.5">{t("Est. Eksposur", "Est. Exposure")}</th>
                  <th className="px-4 py-2.5 text-right">{t("Aksi", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0]">
                {audits.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F5F8F6]">
                    <td className="px-4 py-3 font-mono text-[12.5px] font-medium text-[#13221D]">
                      <Link href={`/audit/${a.id}`} className="hover:text-[#12805A] hover:underline">
                        {a.reference}
                      </Link>
                    </td>
                    <td className="px-3 py-3 font-mono text-[12.5px] text-[#4A5F57]">
                      {a.shipmentRef ?? "—"}
                    </td>
                    <td className="px-3 py-3">
                      <AuditStatusBadge status={a.status} />
                    </td>
                    <td className="px-3 py-3 tabular-nums text-[12.5px]">
                      <span className="font-semibold text-[#B42D2D]">{a.summary.critical} critical</span>
                      <span className="text-[#6D7F78]"> · {a.summary.minor} minor</span>
                    </td>
                    <td className="px-3 py-3 font-mono text-[12.5px] tabular-nums text-[#13221D]">
                      {a.risk.status === "estimated" ? idr(a.risk.totalIdr) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/audit/${a.id}`}
                          className="rounded-md border border-[#C2D4CA] bg-white px-2.5 py-1 text-[12px] font-medium text-[#0E322A] hover:bg-[#EAF3EE]"
                        >
                          {t("Buka", "Open")}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(a.id)}
                          className="rounded p-1 text-[#6D7F78] hover:bg-[#FCEEEE] hover:text-[#B42D2D]"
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
      <div className="flex items-start gap-2.5 rounded-lg border border-[#DCE6E0] bg-white px-4 py-3 text-[12px] text-[#6D7F78]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#0E322A]" />
        <p>
          {t(
            "JalurHijau adalah asisten verifikasi dokumen pra-pengajuan. Bukan platform kepabeanan resmi, tidak terhubung dengan CEISA, dan tidak menjamin penetapan Jalur Hijau.",
            "JalurHijau is a pre-submission document quality assurance assistant. It is not an official customs platform, does not integrate with CEISA, and does not guarantee Green Channel treatment.",
          )}
        </p>
      </div>
    </div>
  );
}
