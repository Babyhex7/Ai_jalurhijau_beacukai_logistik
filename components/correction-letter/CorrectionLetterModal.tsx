"use client";

import { useState } from "react";
import { X, Copy, Check, Download, Printer, ShieldAlert } from "lucide-react";
import { DOCUMENT_LABELS, type AuditFinding, type AuditReport, type DocumentType } from "@/types/audit";
import { generateCorrectionLetter, type LetterLanguage } from "@/lib/letter-generator";
import { useT } from "@/lib/i18n";

interface Props {
  report: AuditReport;
  finding: AuditFinding;
  initialTargetDoc: DocumentType;
  onClose: () => void;
}

export function CorrectionLetterModal({ report, finding, initialTargetDoc, onClose }: Props) {
  const { lang: appLang, t } = useT();
  const [targetDoc, setTargetDoc] = useState<DocumentType>(initialTargetDoc);
  const [lang, setLang] = useState<LetterLanguage>(appLang);
  const initialDraft = generateCorrectionLetter(report, finding, initialTargetDoc, appLang);
  const [subject, setSubject] = useState(initialDraft.subject);
  const [body, setBody] = useState(initialDraft.body);
  const [recipient, setRecipient] = useState(initialDraft.recipientType);
  const [fileName, setFileName] = useState(initialDraft.fileName);
  const [copied, setCopied] = useState(false);

  const rebuildDraft = (nextDoc: DocumentType, nextLang: LetterLanguage) => {
    const draft = generateCorrectionLetter(report, finding, nextDoc, nextLang);
    setTargetDoc(nextDoc);
    setLang(nextLang);
    setSubject(draft.subject);
    setBody(draft.body);
    setRecipient(draft.recipientType);
    setFileName(draft.fileName);
  };

  const fullText = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="letter-modal-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-[#DCE6E0] bg-white shadow-xl"
      >
        <div className="no-print flex items-start justify-between border-b border-[#DCE6E0] px-5 py-4">
          <div>
            <h2 id="letter-modal-title" className="text-[16px] font-semibold text-[#10211B]">
              {t("Draf Surat Permintaan Koreksi", "Letter of Correction Draft")}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#6D7F78]">
              {finding.label} · {DOCUMENT_LABELS[targetDoc]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#6D7F78] hover:bg-[#EAF3EE] hover:text-[#10211B]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF3F0] bg-[#F5F8F6] px-5 py-2.5 text-[12px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#4C6158]">{t("Penerima:", "Recipient:")}</span>
            <span className="rounded bg-white px-2 py-0.5 font-medium text-[#10211B] ring-1 ring-[#DCE6E0]">
              {recipient}
            </span>
            {finding.deviatingDocuments.length > 1 && (
              <select
                value={targetDoc}
                onChange={(e) => rebuildDraft(e.target.value as DocumentType, lang)}
                className="rounded border border-[#C2D4CA] bg-white px-2 py-0.5 text-[12px]"
              >
                {finding.deviatingDocuments.map((dt) => (
                  <option key={dt} value={dt}>
                    {DOCUMENT_LABELS[dt]}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-md border border-[#C2D4CA] bg-white p-0.5">
            <button
              type="button"
              onClick={() => rebuildDraft(targetDoc, "id")}
              className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                lang === "id" ? "bg-[#0F3D2E] text-white" : "text-[#4C6158]"
              }`}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => rebuildDraft(targetDoc, "en")}
              className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                lang === "en" ? "bg-[#0F3D2E] text-white" : "text-[#4C6158]"
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <div>
            <label htmlFor="letter-subject" className="block text-[12px] font-semibold text-[#4C6158]">
              {t("Subjek", "Subject")}
            </label>
            <input
              id="letter-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#C2D4CA] bg-white px-3 py-2 text-[13px] font-medium text-[#10211B] focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="letter-body" className="block text-[12px] font-semibold text-[#4C6158]">
              {t("Isi Pesan (dapat diedit)", "Message Content (editable)")}
            </label>
            <textarea
              id="letter-body"
              rows={13}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#C2D4CA] bg-white p-3 font-mono text-[12.5px] leading-relaxed text-[#10211B] focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <div className="no-print flex items-start gap-2 rounded-lg border border-[#EED7A7] bg-[#FDF6E7] px-3 py-2 text-[11.5px] text-[#8E560C]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                "JalurHijau hanya menyiapkan draf dan tidak pernah mengirim email secara otomatis. Pastikan semua angka telah dicek sebelum dikirim.",
                "JalurHijau prepares drafts only and never sends communications automatically. Verify all figures against source documents before sending.",
              )}
            </span>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE6E0] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#0A2B20]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? t("Tersalin!", "Copied!") : t("Salin ke Clipboard", "Copy to Clipboard")}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C2D4CA] bg-white px-3 py-2 text-[12.5px] font-medium text-[#10211B] hover:bg-[#F5F8F6]"
            >
              <Download className="h-3.5 w-3.5" />
              {t("Unduh .TXT", "Download .TXT")}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C2D4CA] bg-white px-3 py-2 text-[12.5px] font-medium text-[#10211B] hover:bg-[#F5F8F6]"
            >
              <Printer className="h-3.5 w-3.5" />
              {t("Cetak / Simpan PDF", "Print / Save PDF")}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#52665E] hover:bg-[#EAF3EE] hover:text-[#10211B]"
          >
            {t("Tutup", "Close")}
          </button>
        </div>
      </div>
    </div>
  );
}
