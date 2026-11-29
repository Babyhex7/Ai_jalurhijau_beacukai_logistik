"use client";

import { useSyncExternalStore } from "react";
import { ALL_DEMO_DOCS } from "@/lib/demo/manifest";
import type { AuditReport, DocumentType } from "@/types/audit";

const STORAGE_KEY = "jalurhijau.audits.v1";
const MAX_STORED = 12;
const EMPTY: AuditReport[] = [];

/** In-memory blob URLs for uploaded PDFs during the active browser session (not persisted). */
const sessionPdfUrls = new Map<string, Partial<Record<DocumentType, string>>>();
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: AuditReport[] = EMPTY;

function notify() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function listAudits(): AuditReport[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = EMPTY;
      return cachedList;
    }
    const parsed = JSON.parse(raw);
    cachedList = Array.isArray(parsed) ? (parsed as AuditReport[]) : EMPTY;
    return cachedList;
  } catch {
    return EMPTY;
  }
}

export function useAudits(): AuditReport[] {
  return useSyncExternalStore(subscribe, listAudits, () => EMPTY);
}

export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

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
  const demo = ALL_DEMO_DOCS.find((d) => d.documentType === docType && d.fileName === fileName);
  return demo ? demo.url : null;
}

export function setFindingResolution(auditId: string, field: string, note: string | null) {
  if (typeof window === "undefined") return;
  const list = listAudits();
  const next = list.map((report) => {
    if (report.id !== auditId) return report;
    const resolutions = { ...(report.resolutions ?? {}) };
    if (note === null) {
      delete resolutions[field];
    } else {
      resolutions[field] = {
        resolvedAt: new Date().toISOString(),
        note: note.trim(),
      };
    }
    return { ...report, resolutions };
  });
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedList = next;
    notify();
  } catch {
    // Ignore storage errors
  }
}

export function saveAudit(report: AuditReport) {
  if (typeof window === "undefined") return;
  const existing = listAudits().filter((r) => r.id !== report.id);
  const next = [report, ...existing].slice(0, MAX_STORED);
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedList = next;
    notify();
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
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedList = next;
    notify();
  } catch {
    // Ignore
  }
}
