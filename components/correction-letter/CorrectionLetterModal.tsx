"use client";

import { useState } from "react";
import { X, Copy, Check, Download, Printer, ShieldAlert } from "lucide-react";
import { DOCUMENT_LABELS, type AuditFinding, type AuditReport, type DocumentType } from "@/types/audit";
import { generateCorrectionLetter, type LetterLanguage } from "@/lib/letter-generator";

interface Props {
  report: AuditReport;
  finding: AuditFinding;
  initialTargetDoc: DocumentType;
  onClose: () => void;
}

export function CorrectionLetterModal({ report, finding, initialTargetDoc, onClose }: Props) {
  const [targetDoc, setTargetDoc] = useState<DocumentType>(initialTargetDoc);
  const [lang, setLang] = useState<LetterLanguage>("en");
  const initialDraft = generateCorrectionLetter(report, finding, initialTargetDoc, "en");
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
      // Fallback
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="letter-modal-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-[#E2E6E3] bg-white shadow-xl"
      >
        {/* Header */}
        <div className="no-print flex items-start justify-between border-b border-[#E2E6E3] px-5 py-4">
          <div>
            <h2 id="letter-modal-title" className="text-[16px] font-semibold text-[#1E2925]">
              Letter of Correction Draft
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#66736E]">
              {finding.label} · {DOCUMENT_LABELS[targetDoc]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#66736E] hover:bg-[#EFF2EF] hover:text-[#1E2925]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Controls */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF2EF] bg-[#F7F8F5] px-5 py-2.5 text-[12px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#53605B]">Recipient:</span>
            <span className="rounded bg-white px-2 py-0.5 font-medium text-[#1E2925] ring-1 ring-[#E2E6E3]">
              {recipient}
            </span>
            {finding.deviatingDocuments.length > 1 && (
              <select
                value={targetDoc}
                onChange={(e) => rebuildDraft(e.target.value as DocumentType, lang)}
                className="rounded border border-[#D4DBD6] bg-white px-2 py-0.5 text-[12px]"
              >
                {finding.deviatingDocuments.map((dt) => (
                  <option key={dt} value={dt}>
                    {DOCUMENT_LABELS[dt]}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-1 rounded border border-[#D4DBD6] bg-white p-0.5">
            <button
              type="button"
              onClick={() => rebuildDraft(targetDoc, "en")}
              className={`rounded px-2 py-0.5 text-[11.5px] font-medium ${
                lang === "en" ? "bg-[#123B32] text-white" : "text-[#53605B]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => rebuildDraft(targetDoc, "id")}
              className={`rounded px-2 py-0.5 text-[11.5px] font-medium ${
                lang === "id" ? "bg-[#123B32] text-white" : "text-[#53605B]"
              }`}
            >
              Bahasa Indonesia
            </button>
          </div>
        </div>

        {/* Editable fields */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <div>
            <label htmlFor="letter-subject" className="block text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
              Subject
            </label>
            <input
              id="letter-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D4DBD6] bg-white px-3 py-2 text-[13px] font-medium text-[#1E2925] focus:border-[#17845B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="letter-body" className="block text-[11.5px] font-semibold uppercase tracking-wider text-[#53605B]">
              Message Content (editable)
            </label>
            <textarea
              id="letter-body"
              rows={14}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D4DBD6] bg-white p-3 font-mono text-[12.5px] leading-relaxed text-[#1E2925] focus:border-[#17845B] focus:outline-none"
            />
          </div>

          <div className="no-print flex items-start gap-2 rounded-md border border-[#EED7A7] bg-[#FDF6E7] px-3 py-2 text-[11.5px] text-[#8E560C]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              JalurHijau prepares drafts only and never sends communications automatically. Verify all figures
              against source documents before sending.
            </span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E6E3] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#123B32] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#0D2C25]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied to clipboard" : "Copy to Clipboard"}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DBD6] bg-white px-3 py-2 text-[12.5px] font-medium text-[#27332F] hover:bg-[#F7F8F5]"
            >
              <Download className="h-3.5 w-3.5" />
              Download .TXT
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DBD6] bg-white px-3 py-2 text-[12.5px] font-medium text-[#27332F] hover:bg-[#F7F8F5]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-2 text-[12.5px] font-medium text-[#66736E] hover:bg-[#EFF2EF] hover:text-[#1E2925]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
