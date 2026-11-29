export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB per file

export function validatePdfClient(file: File): string | null {
  const isPdfName = file.name.toLowerCase().endsWith(".pdf");
  const isPdfMime = !file.type || file.type === "application/pdf";
  if (!isPdfName || !isPdfMime) {
    return "Only PDF files (.pdf) are supported.";
  }
  if (file.size === 0) {
    return "This file is empty.";
  }
  if (file.size > MAX_PDF_BYTES) {
    return `File exceeds the ${MAX_PDF_BYTES / (1024 * 1024)} MB limit.`;
  }
  return null;
}

/** Verifies PDF magic header (%PDF-) on the server so renamed non-PDFs are rejected. */
export function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d    // -
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
