"use client";

import { DEMO_SHIPMENT_DOCS } from "@/lib/demo/manifest";
import type { AuditReport, DocumentType } from "@/types/audit";

const STORAGE_KEY = "jalurhijau.audits.v1";
const MAX_STORED = 12;

/** In-memory blob URLs for uploaded PDFs during the active browser session (not persisted). */
const sessionPdfUrls = new Map<string, Partial<Record<DocumentType, string>>>();

export function registerSessionPdfs(auditId: string, files: Partial<Record<DocumentType, File>>) {
  const map: Partial<Record<DocumentType, string>> = {};
  for (const [k, file] of Object.entries(files) as Array<[DocumentType, File | undefined]>) {
    if (file) map[k] = URL.createObjectURL(file);
  }
  sessionPdfUrls.set(auditId, map);
}

export function getDocumentPreviewUrl(auditId: string, docType: DocumentType, fileName: string): string | null {
  const active = sessionPdfUrls.get(auditId)?.[docType];
  if (active) return active;
  // If this report came from the bundled demo PDFs, link directly to the public file.
  const demo = DEMO_SHIPMENT_DOCS.find((d) => d.documentType === docType && d.fileName === fileName);
  return demo ? demo.url : null;
}

export function listAudits(): AuditReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AuditReport[]) : [];
  } catch {
    return [];
  }
}

export function saveAudit(report: AuditReport) {
  if (typeof window === "undefined") return;
  const existing = listAudits().filter((r) => r.id !== report.id);
  const next = [report, ...existing].slice(0, MAX_STORED);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function getAudit(id: string): AuditReport | null {
  return listAudits().find((r) => r.id === id) ?? null;
}

export function deleteAudit(id: string) {
  if (typeof window === "undefined") return;
  const next = listAudits().filter((r) => r.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}
