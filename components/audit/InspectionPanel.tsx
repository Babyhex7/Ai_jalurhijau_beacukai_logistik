"use client";

import { useState } from "react";
import { FileText, Mail, ExternalLink, Eye, EyeOff, CheckCircle2, RotateCcw } from "lucide-react";
import {
  DOCUMENT_LABELS,
  DOCUMENT_TYPES,
  type AuditFinding,
  type AuditReport,
  type DocumentType,
  type FindingResolution,
} from "@/types/audit";
import { FIELD_RULES } from "@/lib/audit-engine/config";
import { getDocumentPreviewUrl } from "@/lib/store/audits";
import { useT } from "@/lib/i18n";
import { SeverityBadge } from "@/components/ui/SeverityBadge";

interface Props {
  report: AuditReport;
  finding: AuditFinding;
  resolution?: FindingResolution;
  onResolve: (field: string, note: string | null) => void;
  onOpenLetter: (finding: AuditFinding, targetDoc: DocumentType) => void;
}

const FIELD_WHY_ID: Record<string, string> = {
  blNumber: "Nomor B/L menghubungkan pemberitahuan impor dengan dokumen pengangkutan. Referensi yang berbeda dapat menunjuk pengiriman lain.",
  consignee: "Identitas importir/consignee harus merujuk pada badan hukum yang sama di seluruh dokumen pengiriman.",
  hsCode: "Digit HS Code menentukan pos tarif dan ketentuan impor. JalurHijau memeriksa konsistensi antar dokumen, bukan menetapkan klasifikasi resmi.",
  grossWeightKg: "Berat kotor dicocokkan dengan manifes pengangkutan dan B/L saat proses kepabeanan.",
  netWeightKg: "Berat bersih digunakan untuk pemeriksaan kuantitas pada pemberitahuan impor.",
  totalPackages: "Jumlah kemasan pada PIB harus sesuai dengan manifes dan B/L; perbedaan sering memicu pemeriksaan fisik.",
  declaredValue: "Nilai transaksi menjadi dasar nilai pabean. Perbandingan hanya dilakukan bila mata uang dan Incoterm sama.",
};

export function InspectionPanel({ report, finding, resolution, onResolve, onOpenLetter }: Props) {
  const { lang, t, fieldLabel } = useT();
  const [previewDoc, setPreviewDoc] = useState<DocumentType | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const rule = FIELD_RULES[finding.field];
  const needsResolution =
    finding.severity === "CRITICAL" ||
    finding.severity === "MISSING" ||
    finding.severity === "NEEDS_REVIEW";

  const activeDocRecord = previewDoc
    ? report.documents.find((d) => d.documentType === previewDoc)
    : null;
  const activePreviewUrl =
    previewDoc && activeDocRecord
      ? getDocumentPreviewUrl(report.id, previewDoc, activeDocRecord.fileName)
      : null;
  const activePage = previewDoc ? finding.cells[previewDoc].page ?? 1 : 1;

  return (
    <aside className="rounded-xl border border-[#DCE6E0] bg-white">
      <div className="border-b border-[#DCE6E0] px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14.5px] font-semibold text-[#10211B]">{fieldLabel(finding.field)}</h3>
          <SeverityBadge status={finding.severity} />
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4C6158]">{finding.explanation}</p>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-lg border border-[#DCE6E0] bg-[#F5F8F6] p-3 text-[12px]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium text-[#4C6158]">{t("Nilai rujukan", "Comparison reference")}</span>
            <span className="font-mono font-semibold text-[#10211B]">
              {finding.referenceDisplay ?? t("Tidak tersedia", "Unavailable")}
            </span>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#6D7F78]">
            {lang === "id" ? FIELD_WHY_ID[finding.field] ?? rule.why : rule.why}
          </p>
        </div>

        {finding.recommendation && (
          <div className="rounded-lg border border-[#C6E4D5] bg-[#EDF8F2] p-3.5">
            <div className="text-[11.5px] font-semibold text-[#0F3D2E]">
              {t("Tindakan yang Disarankan", "Recommended Action")}
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#10211B]">{finding.recommendation}</p>
            {finding.deviatingDocuments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {finding.deviatingDocuments.map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    onClick={() => onOpenLetter(finding, dt)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#0A2B20]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#34D399]" />
                    {t("Buat Surat Koreksi", "Generate Correction Letter")} ({DOCUMENT_LABELS[dt]})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive Operator Resolution (Human-in-the-Loop) */}
        {needsResolution && (
          <div className="no-print rounded-lg border border-[#DCE6E0] bg-[#FAFDFB] p-3.5">
            {resolution ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#12805A]">
                    <CheckCircle2 className="h-4 w-4" />
                    {t("Sudah Dikonfirmasi Operator", "Verified by Operator")}
                  </span>
                  <button
                    type="button"
                    onClick={() => onResolve(finding.field, null)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#6D7F78] hover:text-[#10211B]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t("Batalkan", "Undo")}
                  </button>
                </div>
                {resolution.note && (
                  <p className="rounded bg-white px-2.5 py-1.5 text-[12px] text-[#4C6158] ring-1 ring-[#E3ECE7]">
                    {resolution.note}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-[11.5px] font-semibold text-[#4C6158]">
                  {t("Verifikasi Operator (Human-in-the-Loop)", "Operator Verification")}
                </div>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder={t(
                    "Catatan opsional (mis. B/L revisi diterima dari pelayaran)…",
                    "Optional note (e.g. Revised B/L confirmed by carrier)…",
                  )}
                  className="w-full rounded-md border border-[#C2D4CA] bg-white px-2.5 py-1.5 text-[12px] text-[#10211B] placeholder:text-[#8CA098] focus:border-[#10B981] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    onResolve(finding.field, noteInput);
                    setNoteInput("");
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#12805A] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#12805A] transition-colors hover:bg-[#EDF8F2]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t("Tandai Sudah Dikonfirmasi", "Mark as Verified")}
                </button>
              </div>
            )}
          </div>
        )}

        <div>
          <div className="text-[12px] font-semibold text-[#4C6158]">
            {t("Bukti Sumber per Dokumen", "Source Evidence by Document")}
          </div>
          <div className="mt-2 divide-y divide-[#EEF3F0] rounded-lg border border-[#DCE6E0]">
            {DOCUMENT_TYPES.map((dt) => {
              const cell = finding.cells[dt];
              const docRec = report.documents.find((d) => d.documentType === dt);
              const url = docRec ? getDocumentPreviewUrl(report.id, dt, docRec.fileName) : null;
              const isOpen = previewDoc === dt;

              return (
                <div key={dt} className="p-3 text-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-medium text-[#10211B]">
                      <FileText className="h-3.5 w-3.5 text-[#6D7F78]" />
                      <span>{DOCUMENT_LABELS[dt]}</span>
                    </div>
                    <SeverityBadge status={cell.status} />
                  </div>

                  <div className="mt-1.5 grid grid-cols-1 gap-x-3 gap-y-1 text-[11.5px] sm:grid-cols-2">
                    <div className="min-w-0 break-words">
                      <span className="text-[#6D7F78]">{t("Mentah", "Raw")}: </span>
                      <span className="font-mono text-[#10211B]">{cell.rawValue ?? "—"}</span>
                    </div>
                    <div className="min-w-0 break-words">
                      <span className="text-[#6D7F78]">{t("Normalisasi", "Normalized")}: </span>
                      <span className="font-mono text-[#10211B]">
                        {cell.normalized !== null ? String(cell.normalized) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6D7F78]">{t("Halaman", "Page")}: </span>
                      <span className="tabular-nums text-[#10211B]">{cell.page ?? "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6D7F78]">{t("Keyakinan", "Confidence")}: </span>
                      <span className="tabular-nums text-[#10211B]">
                        {cell.confidence !== null
                          ? `${Math.round(cell.confidence * 100)}%`
                          : docRec?.method === "rules"
                            ? t("Parser deterministik", "Deterministic parser")
                            : "—"}
                      </span>
                    </div>
                  </div>

                  {cell.note && <p className="mt-1.5 text-[11.5px] text-[#52665E]">{cell.note}</p>}

                  {url && (
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(isOpen ? null : dt)}
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#12805A] hover:underline"
                      >
                        {isOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {isOpen
                          ? t("Tutup pratinjau PDF", "Hide PDF preview")
                          : `${t("Pratinjau PDF", "Preview PDF")} (p.${cell.page ?? 1})`}
                      </button>
                      <a
                        href={`${url}#page=${cell.page ?? 1}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11.5px] text-[#52665E] hover:text-[#10211B] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {t("Buka file", "Open file")}
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {previewDoc && activePreviewUrl && (
          <div className="overflow-hidden rounded-lg border border-[#DCE6E0]">
            <div className="flex items-center justify-between bg-[#F5F8F6] px-3 py-2 text-[11.5px] font-medium text-[#10211B]">
              <span>
                {DOCUMENT_LABELS[previewDoc]} — {t("Halaman", "Page")} {activePage}
              </span>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="text-[#52665E] hover:text-[#10211B]"
              >
                {t("Tutup", "Close")}
              </button>
            </div>
            <iframe
              src={`${activePreviewUrl}#page=${activePage}`}
              title={`${DOCUMENT_LABELS[previewDoc]} PDF Preview`}
              className="h-80 w-full bg-white"
            />
          </div>
        )}
      </div>
    </aside>
  );
}
