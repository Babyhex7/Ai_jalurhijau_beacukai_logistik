"use client";

import { useLang } from "@/lib/i18n";

export function LangToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useLang();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center rounded-md p-0.5 text-[11.5px] font-semibold ${
        dark
          ? "border border-white/15 bg-white/8"
          : "border border-[#D4DFD9] bg-[#F2F6F4]"
      }`}
    >
      <button
        type="button"
        onClick={() => setLang("id")}
        className={`rounded px-2 py-0.5 transition-colors ${
          lang === "id"
            ? dark
              ? "bg-[#10B981] text-[#07221B]"
              : "bg-[#0E322A] text-white"
            : dark
              ? "text-white/70 hover:text-white"
              : "text-[#53665E] hover:text-[#14221E]"
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded px-2 py-0.5 transition-colors ${
          lang === "en"
            ? dark
              ? "bg-[#10B981] text-[#07221B]"
              : "bg-[#0E322A] text-white"
            : dark
              ? "text-white/70 hover:text-white"
              : "text-[#53665E] hover:text-[#14221E]"
        }`}
      >
        EN
      </button>
    </div>
  );
}
