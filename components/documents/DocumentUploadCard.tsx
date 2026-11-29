"use client";

import { useRef, useState } from "react";
import { FileText, Upload, X, RefreshCw, AlertCircle, ExternalLink, CheckCircle2 } from "lucide-react";
import { DOCUMENT_LABELS, type DocumentType } from "@/types/audit";
import { formatBytes, validatePdfClient } from "@/lib/validation/upload";
import { useT } from "@/lib/i18n";

const SLOT_HINTS: Record<
  DocumentType,
  { issuerId: string; issuerEn: string; fieldsId: string; fieldsEn: string }
> = {
  commercial_invoice: {
    issuerId: "Diterbitkan oleh Supplier",
    issuerEn: "Issued by Supplier",
    fieldsId: "Nomor B/L, Importir, HS Code, Berat, Kemasan, Nilai Transaksi",
    fieldsEn: "B/L, Importer, HS Code, Weights, Packages, Declared Value",
  },
  packing_list: {
    issuerId: "Diterbitkan oleh Supplier",
    issuerEn: "Issued by Supplier",
    fieldsId: "Nomor B/L, Consignee, HS Code, Berat Kotor & Bersih, Kemasan",
    fieldsEn: "B/L, Consignee, HS Code, Gross & Net Weight, Packages",
  },
  bill_of_lading: {
    issuerId: "Diterbitkan oleh Pelayaran / Forwarder",
    issuerEn: "Issued by Shipping Line",
    fieldsId: "Nomor B/L, Consignee, Berat Kotor, Jumlah Kemasan",
    fieldsEn: "B/L Number, Consignee, Gross Weight, Packages",
  },
  draft_pib: {
    issuerId: "Disiapkan oleh PPJK (BC 2.0)",
    issuerEn: "Prepared by PPJK (BC 2.0)",
    fieldsId: "Seluruh 7 bidang pemberitahuan dicek sebelum pengajuan CEISA",
    fieldsEn: "All 7 declaration fields checked before CEISA submission",
  },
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
  const { t } = useT();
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
      className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition-colors ${
        dragging
          ? "border-[#10B981] bg-[#EDF8F2]"
          : error
            ? "border-[#E3A0A0]"
            : file
              ? "border-[#A7D7C0]"
              : "border-[#DCE6E0] hover:border-[#B9CEC2]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-semibold text-[#10211B]">{DOCUMENT_LABELS[slot]}</h3>
            <p className="mt-0.5 text-[12px] text-[#6D7F78]">{t(hint.issuerId, hint.issuerEn)}</p>
          </div>
          {file ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF8F2] px-2 py-0.5 text-[11px] font-semibold text-[#12805A]">
              <CheckCircle2 className="h-3 w-3" />
              {t("Siap", "Ready")}
            </span>
          ) : (
            <span className="rounded-md bg-[#F5F8F6] px-2 py-0.5 text-[11px] font-medium text-[#6D7F78]">
              {t("Wajib", "Required")}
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
          <div className="mt-3.5 rounded-lg border border-[#DCE6E0] bg-[#F5F8F6] p-3">
            <div className="flex items-start gap-2.5">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[12.5px] font-medium text-[#10211B]" title={file.name}>
                  {file.name}
                </p>
                <p className="mt-0.5 text-[11.5px] tabular-nums text-[#6D7F78]">
                  PDF · {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#DCE6E0] pt-2.5">
              <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-[#C2D4CA] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#10211B] hover:bg-[#EAF3EE] disabled:opacity-50"
              >
                <RefreshCw className="h-3 w-3" />
                {t("Ganti", "Replace")}
              </button>
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[#C2D4CA] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#10211B] hover:bg-[#EAF3EE]"
                >
                  <ExternalLink className="h-3 w-3" />
                  {t("Lihat PDF", "View PDF")}
                </a>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemove(slot)}
                className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium text-[#6D7F78] hover:bg-[#FCEEEE] hover:text-[#B42D2D] disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
                {t("Hapus", "Remove")}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="mt-3.5 flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-[#BFD1C7] bg-[#F5F8F6]/70 px-3 py-5 text-center transition-colors hover:border-[#10B981] hover:bg-[#EDF8F2] disabled:opacity-50"
          >
            <Upload className="h-4.5 w-4.5 text-[#4C6158]" />
            <span className="mt-2 text-[12.5px] font-medium text-[#10211B]">
              {t("Tarik PDF ke sini atau", "Drop PDF here or")}{" "}
              <span className="font-semibold text-[#12805A] underline">{t("pilih file", "browse")}</span>
            </span>
            <span className="mt-0.5 text-[11px] text-[#6D7F78]">
              {t("Format PDF hingga 10 MB", "PDF up to 10 MB")}
            </span>
          </button>
        )}

        {error && (
          <div className="mt-2.5 flex items-start gap-1.5 rounded-md bg-[#FCEEEE] px-2.5 py-1.5 text-[12px] text-[#B42D2D]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <p className="mt-3 border-t border-[#EEF3F0] pt-2.5 text-[11px] text-[#6D7F78]">
        {t(hint.fieldsId, hint.fieldsEn)}
      </p>
    </div>
  );
}
