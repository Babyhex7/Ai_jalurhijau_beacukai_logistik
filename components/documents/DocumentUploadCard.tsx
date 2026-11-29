"use client";

import { useRef, useState } from "react";
import { FileText, Upload, X, RefreshCw, AlertCircle, ExternalLink, CheckCircle2 } from "lucide-react";
import { DOCUMENT_LABELS, type DocumentType } from "@/types/audit";
import { formatBytes, validatePdfClient } from "@/lib/validation/upload";

const SLOT_HINTS: Record<DocumentType, { issuer: string; fields: string }> = {
  commercial_invoice: { issuer: "Issued by Supplier", fields: "B/L, Importer, HS Code, Weights, Packages, Value" },
  packing_list: { issuer: "Issued by Supplier", fields: "B/L, Consignee, HS Code, Gross & Net Weight, Packages" },
  bill_of_lading: { issuer: "Issued by Shipping Line", fields: "B/L Number, Consignee, Gross Weight, Packages" },
  draft_pib: { issuer: "Prepared by PPJK (BC 2.0)", fields: "All 7 declaration fields checked before CEISA" },
};

interface Props {
  slot: DocumentType;
  file: File | null;
  demoUrl?: string;
  error: string | null;
  disabled?: boolean;
  onSelect: (slot: DocumentType, file: File) => void;
  onRemove: (slot: DocumentType) => void;
  onError: (slot: DocumentType, message: string | null) => void;
}

export function DocumentUploadCard({
  slot,
  file,
  demoUrl,
  error,
  disabled,
  onSelect,
  onRemove,
  onError,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hint = SLOT_HINTS[slot];

  const handleFile = (candidate: File | undefined) => {
    if (!candidate || disabled) return;
    const err = validatePdfClient(candidate);
    if (err) {
      onError(slot, err);
      return;
    }
    onError(slot, null);
    onSelect(slot, candidate);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files[0]);
      }}
      className={`flex flex-col justify-between rounded-lg border bg-white p-4 transition-colors ${
        dragging
          ? "border-[#17845B] bg-[#F3FAF7]"
          : error
            ? "border-[#E3A0A0]"
            : file
              ? "border-[#B9D8C9]"
              : "border-[#E2E6E3] hover:border-[#C5CEC8]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1E2925]">{DOCUMENT_LABELS[slot]}</h3>
            <p className="mt-0.5 text-[12px] text-[#77827C]">{hint.issuer}</p>
          </div>
          {file ? (
            <span className="inline-flex items-center gap-1 rounded bg-[#EDF7F2] px-2 py-0.5 text-[11px] font-medium text-[#146C4B]">
              <CheckCircle2 className="h-3 w-3" />
              Ready
            </span>
          ) : (
            <span className="rounded bg-[#EFF2EF] px-2 py-0.5 text-[11px] font-medium text-[#66736E]">
              Required
            </span>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          disabled={disabled}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {file ? (
          <div className="mt-3.5 rounded-md border border-[#E2E6E3] bg-[#F7F8F5] p-3">
            <div className="flex items-start gap-2.5">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#123B32]" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[12.5px] font-medium text-[#1E2925]" title={file.name}>
                  {file.name}
                </p>
                <p className="mt-0.5 text-[11.5px] tabular-nums text-[#77827C]">
                  PDF · {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E2E6E3] pt-2.5">
              <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded border border-[#D4DBD6] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#27332F] hover:bg-[#EFF2EF] disabled:opacity-50"
              >
                <RefreshCw className="h-3 w-3" />
                Replace
              </button>
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-[#D4DBD6] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#27332F] hover:bg-[#EFF2EF]"
                >
                  <ExternalLink className="h-3 w-3" />
                  View PDF
                </a>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemove(slot)}
                className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium text-[#77827C] hover:bg-[#FCEEEE] hover:text-[#B42D2D] disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="mt-3.5 flex w-full flex-col items-center justify-center rounded-md border border-dashed border-[#C7D0CA] bg-[#F7F8F5]/70 px-3 py-5 text-center transition-colors hover:border-[#17845B] hover:bg-[#F3FAF7] disabled:opacity-50"
          >
            <Upload className="h-4.5 w-4.5 text-[#53605B]" />
            <span className="mt-2 text-[12.5px] font-medium text-[#1E2925]">
              Drop PDF here or <span className="text-[#17845B] underline">browse</span>
            </span>
            <span className="mt-0.5 text-[11px] text-[#77827C]">PDF up to 10 MB</span>
          </button>
        )}

        {error && (
          <div className="mt-2.5 flex items-start gap-1.5 rounded bg-[#FCEEEE] px-2.5 py-1.5 text-[12px] text-[#B42D2D]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <p className="mt-3 border-t border-[#EFF2EF] pt-2.5 text-[11px] text-[#77827C]">{hint.fields}</p>
    </div>
  );
}
