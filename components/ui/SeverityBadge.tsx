"use client";

import type { AuditStatus, CellStatus } from "@/types/audit";
import { useT } from "@/lib/i18n";

const SEVERITY_STYLE: Record<CellStatus, { id: string; en: string; dot: string; text: string; bg: string }> = {
  MATCH: { id: "Cocok", en: "Match", dot: "bg-[#12805A]", text: "text-[#12805A]", bg: "bg-[#EDF8F2]" },
  MINOR: { id: "Minor", en: "Minor", dot: "bg-[#D99A28]", text: "text-[#9A670E]", bg: "bg-[#FDF6E7]" },
  CRITICAL: { id: "Kritis", en: "Critical", dot: "bg-[#D94B4B]", text: "text-[#B42D2D]", bg: "bg-[#FCEEEE]" },
  MISSING: { id: "Kosong", en: "Missing", dot: "bg-[#6D7F78]", text: "text-[#4C6158]", bg: "bg-[#EFF2EF]" },
  NEEDS_REVIEW: { id: "Perlu Tinjauan", en: "Needs Review", dot: "bg-[#C87D18]", text: "text-[#8E560C]", bg: "bg-[#FEF5E7]" },
  NOT_APPLICABLE: { id: "N/A", en: "N/A", dot: "bg-[#CDD4CF]", text: "text-[#6D7F78]", bg: "bg-transparent" },
};

export function SeverityBadge({ status }: { status: CellStatus }) {
  const { t } = useT();
  const s = SEVERITY_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11.5px] font-medium ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {t(s.id, s.en)}
    </span>
  );
}

const AUDIT_STATUS_STYLE: Record<AuditStatus, { id: string; en: string; cls: string }> = {
  ACTION_REQUIRED: {
    id: "PERLU TINDAKAN",
    en: "ACTION REQUIRED",
    cls: "border-[#F0C7C7] bg-[#FCEEEE] text-[#A82727]",
  },
  EXTRACTION_INCOMPLETE: {
    id: "EKSTRAKSI BELUM LENGKAP",
    en: "EXTRACTION INCOMPLETE",
    cls: "border-[#EED7A7] bg-[#FDF6E7] text-[#8E560C]",
  },
  REVIEW_REQUIRED: {
    id: "PERLU TINJAUAN",
    en: "REVIEW REQUIRED",
    cls: "border-[#EED7A7] bg-[#FDF6E7] text-[#8E560C]",
  },
  READY_FOR_MANUAL_REVIEW: {
    id: "SIAP TINJAU MANUAL",
    en: "READY FOR MANUAL REVIEW",
    cls: "border-[#BCE0CF] bg-[#EDF8F2] text-[#12805A]",
  },
};

export function AuditStatusBadge({ status }: { status: AuditStatus }) {
  const { t } = useT();
  const s = AUDIT_STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center rounded border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${s.cls}`}>
      {t(s.id, s.en)}
    </span>
  );
}
