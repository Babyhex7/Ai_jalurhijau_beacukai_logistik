import type { AuditStatus, CellStatus } from "@/types/audit";

const SEVERITY_STYLE: Record<CellStatus, { label: string; dot: string; text: string; bg: string }> = {
  MATCH: { label: "Match", dot: "bg-[#16865B]", text: "text-[#146C4B]", bg: "bg-[#EDF7F2]" },
  MINOR: { label: "Minor", dot: "bg-[#D99A28]", text: "text-[#9A670E]", bg: "bg-[#FDF6E7]" },
  CRITICAL: { label: "Critical", dot: "bg-[#D94B4B]", text: "text-[#B42D2D]", bg: "bg-[#FCEEEE]" },
  MISSING: { label: "Missing", dot: "bg-[#77827C]", text: "text-[#53605B]", bg: "bg-[#EFF2EF]" },
  NEEDS_REVIEW: { label: "Needs Review", dot: "bg-[#C87D18]", text: "text-[#8E560C]", bg: "bg-[#FEF5E7]" },
  NOT_APPLICABLE: { label: "N/A", dot: "bg-[#CDD4CF]", text: "text-[#77827C]", bg: "bg-transparent" },
};

export function SeverityBadge({ status }: { status: CellStatus }) {
  const s = SEVERITY_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11.5px] font-medium ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

const AUDIT_STATUS_STYLE: Record<AuditStatus, { label: string; sub: string; cls: string }> = {
  ACTION_REQUIRED: {
    label: "ACTION REQUIRED",
    sub: "Critical discrepancies detected before submission",
    cls: "border-[#F0C7C7] bg-[#FCEEEE] text-[#A82727]",
  },
  EXTRACTION_INCOMPLETE: {
    label: "EXTRACTION INCOMPLETE",
    sub: "One or more documents could not be extracted",
    cls: "border-[#EED7A7] bg-[#FDF6E7] text-[#8E560C]",
  },
  REVIEW_REQUIRED: {
    label: "REVIEW REQUIRED",
    sub: "Missing or low-confidence fields need manual check",
    cls: "border-[#EED7A7] bg-[#FDF6E7] text-[#8E560C]",
  },
  READY_FOR_MANUAL_REVIEW: {
    label: "READY FOR MANUAL REVIEW",
    sub: "No critical discrepancies found — verify before CEISA submission",
    cls: "border-[#BCE0CF] bg-[#EDF7F2] text-[#146C4B]",
  },
};

export function AuditStatusBadge({ status }: { status: AuditStatus }) {
  const s = AUDIT_STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center rounded border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${s.cls}`}>
      {s.label}
    </span>
  );
}
