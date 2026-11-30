"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type { FieldKey } from "@/types/audit";

export type Lang = "id" | "en";

const FIELD_LABELS_I18N: Record<FieldKey, { id: string; en: string }> = {
  blNumber: { id: "Nomor B/L", en: "B/L Number" },
  consignee: { id: "Importir / Consignee", en: "Importer / Consignee" },
  hsCode: { id: "HS Code", en: "HS Code" },
  grossWeightKg: { id: "Berat Kotor", en: "Gross Weight" },
  netWeightKg: { id: "Berat Bersih", en: "Net Weight" },
  totalPackages: { id: "Jumlah Kemasan", en: "Total Packages" },
  declaredValue: { id: "Nilai Transaksi", en: "Declared Value" },
};

const KEY = "jalurhijau.lang.v1";
const listeners = new Set<() => void>();
let currentLang: Lang = "id";
let hydratedStorage = false;

function subscribe(l: () => void) {
  listeners.add(l);
  if (!hydratedStorage && typeof window !== "undefined") {
    hydratedStorage = true;
    const stored = window.localStorage.getItem(KEY);
    if ((stored === "en" || stored === "id") && stored !== currentLang) {
      currentLang = stored;
      queueMicrotask(() => {
        for (const fn of listeners) fn();
      });
    }
  }
  return () => {
    listeners.delete(l);
  };
}

function getSnapshot(): Lang {
  return currentLang;
}

export function setAppLang(next: Lang) {
  currentLang = next;
  hydratedStorage = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Ignore storage errors
    }
  }
  for (const l of listeners) l();
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "id",
  setLang: setAppLang,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, getSnapshot, () => "id");
  return <LangContext.Provider value={{ lang, setLang: setAppLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Tiny helper: t("Teks Indonesia", "English text") */
export function useT() {
  const { lang, setLang } = useLang();
  const t = (idText: string, enText: string) => (lang === "id" ? idText : enText);
  const fieldLabel = (field: FieldKey) => FIELD_LABELS_I18N[field]?.[lang] ?? field;
  return { lang, setLang, t, fieldLabel };
}
