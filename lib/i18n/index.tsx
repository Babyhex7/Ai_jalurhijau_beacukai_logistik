"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

export type Lang = "id" | "en";

const KEY = "jalurhijau.lang.v1";
const listeners = new Set<() => void>();
let currentLang: Lang = "id";

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function getSnapshot(): Lang {
  if (typeof window === "undefined") return "id";
  const stored = window.localStorage.getItem(KEY);
  if (stored === "en" || stored === "id") currentLang = stored;
  return currentLang;
}

export function setAppLang(next: Lang) {
  currentLang = next;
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
  return { lang, setLang, t };
}
