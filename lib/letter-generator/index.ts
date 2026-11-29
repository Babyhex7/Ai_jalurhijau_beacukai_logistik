import {
  DOCUMENT_LABELS,
  DOCUMENT_SHORT,
  type AuditFinding,
  type AuditReport,
  type DocumentType,
} from "@/types/audit";
import { DOCUMENT_ISSUER } from "@/lib/audit-engine/config";

export type LetterLanguage = "en" | "id";

export interface CorrectionLetterDraft {
  recipientType: string;
  targetDocument: DocumentType;
  subject: string;
  body: string;
  fileName: string;
}

export function generateCorrectionLetter(
  report: AuditReport,
  finding: AuditFinding,
  targetDoc: DocumentType,
  lang: LetterLanguage = "en",
): CorrectionLetterDraft {
  const issuer = DOCUMENT_ISSUER[targetDoc];
  const cell = finding.cells[targetDoc];
  const refDoc = finding.referenceSources[0];
  const refDocLabel = refDoc ? DOCUMENT_LABELS[refDoc] : "supporting documents";
  const blRef = report.shipmentRef || "N/A";
  const targetDocName = DOCUMENT_LABELS[targetDoc];
  const targetFile = report.documents.find((d) => d.documentType === targetDoc)?.fileName ?? targetDocName;
  const currentVal = cell.display ?? cell.rawValue ?? "Not found";
  const expectedVal = finding.referenceDisplay ?? "See supporting documents";
  const refList = finding.referenceSources.map((d) => DOCUMENT_LABELS[d]).join(" and ");

  const safeRef = blRef.replace(/[^A-Za-z0-9_-]/g, "");
  const fileName = `correction-request-${targetDoc}-${finding.field}-${safeRef || report.id}.txt`;

  if (lang === "id") {
    const isInternal = !issuer.external;
    const subject = isInternal
      ? `Permintaan Perbaikan Internal ${targetDocName} — B/L ${blRef} (${finding.label})`
      : `Permintaan Revisi ${targetDocName} — B/L ${blRef} (${finding.label})`;

    const body = isInternal
      ? `Yth. ${issuer.id},

Berdasarkan hasil pemeriksaan dokumen pra-pengajuan (pre-submission audit) pada referensi audit ${report.reference}, ditemukan ketidaksesuaian data pada ${targetDocName} (${targetFile}) sebelum pengajuan PIB.

Detail Ketidaksesuaian:
- Nomor B/L            : ${blRef}
- Bidang Dokumen       : ${finding.label}
- Nilai pada ${targetDocName} : ${currentVal}
- Nilai rujukan (${refList || refDocLabel}) : ${expectedVal}
- Ringkasan Temuan     : ${finding.explanation}

Mohon untuk meninjau ulang dan memperbarui nilai ${finding.label} pada ${targetDocName} sesuai dengan dokumen pendukung terverifikasi sebelum pengajuan dilakukan melalui CEISA.

Catatan: Draft ini dibuat sebagai alat bantu verifikasi oleh JalurHijau. Harap konfirmasi ulang seluruh angka terhadap dokumen sumber asli sebelum melakukan perubahan.

Terima kasih atas kerja samanya.

Hormat kami,
Tim Operasional Ekspor-Impor / PPJK`
      : `Yth. ${issuer.id},

Pada proses verifikasi dokumen impor pra-pengajuan kami untuk pengiriman dengan referensi B/L ${blRef}, kami menemukan ketidaksesuaian informasi pada ${targetDocName} (${targetFile}).

Detail Ketidaksesuaian:
- Nomor B/L            : ${blRef}
- Bidang Dokumen       : ${finding.label}
- Nilai tercatat pada ${targetDocName} : ${currentVal}
- Nilai terverifikasi pada ${refList || refDocLabel} : ${expectedVal}
- Keterangan           : ${finding.explanation}

Kami mohon bantuan Bapak/Ibu untuk meninjau dan menerbitkan revisi atas ${targetDocName} tersebut agar konsisten dengan dokumen pendukung sebelum pemberitahuan impor (PIB) kami ajukan.

Mohon konfirmasi estimasi waktu penerbitan dokumen revisi. Terima kasih banyak atas kerja sama dan bantuannya.

Hormat kami,
Tim Operasional Impor / PPJK`;

    return { recipientType: issuer.id, targetDocument: targetDoc, subject, body, fileName };
  }

  const isInternal = !issuer.external;
  const subject = isInternal
    ? `Internal Revision Required: ${targetDocName} — B/L ${blRef} (${finding.label})`
    : `Request for Correction of ${targetDocName} — B/L ${blRef}`;

  const body = isInternal
    ? `Dear ${issuer.en},

During our pre-submission document audit (Ref: ${report.reference}), we identified a discrepancy in the ${targetDocName} (${targetFile}) that requires correction before customs declaration submission.

Discrepancy Summary:
- Shipment / B/L Reference : ${blRef}
- Field                    : ${finding.label}
- Current value in ${DOCUMENT_SHORT[targetDoc]} : ${currentVal}
- Verified value in ${refList || refDocLabel} : ${expectedVal}
- Audit Note               : ${finding.explanation}

Action Requested:
Please verify against the original supporting documents and update the ${finding.label} on the ${targetDocName} prior to submitting via CEISA.

Note: This draft was prepared as decision support via JalurHijau. Final verification remains the responsibility of the reviewing operator.

Thank you,
Import Documentation Team`
    : `Dear ${issuer.en},

During our pre-submission document verification for shipment B/L ${blRef}, we identified a discrepancy in the ${finding.label.toLowerCase()} between the ${targetDocName} and our supporting shipment documents (${refList || refDocLabel}).

Discrepancy Details:
- Shipment / B/L Reference : ${blRef}
- Document File            : ${targetFile}
- Field                    : ${finding.label}
- Current value in ${targetDocName} : ${currentVal}
- Verified value in ${refList || refDocLabel} : ${expectedVal}

We kindly request your assistance in reviewing and issuing a corrected ${targetDocName} before our customs declaration (PIB) is submitted.

Please let us know once the revised document is available. Thank you for your prompt cooperation.

Best regards,
Import Operations & Customs Documentation Team`;

  return { recipientType: issuer.en, targetDocument: targetDoc, subject, body, fileName };
}
