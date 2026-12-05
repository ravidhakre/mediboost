"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current =
    SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div ref={containerRef} data-no-translate="true" className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select website language"
        className={`inline-flex items-center gap-1.5 rounded-xl border border-[#D6C9B4] bg-[#FFF8ED] font-bold text-[#073F30] transition hover:border-[#F47718] ${
          compact ? "px-2.5 py-2 text-xs" : "px-3 py-2 text-xs"
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-[#F47718]" />
        <span>{compact ? current.shortLabel : current.nativeName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#073F30] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Indian languages"
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-1.5 shadow-2xl"
        >
          <p className="px-2.5 py-1.5 text-[10px] font-extrabold tracking-widest text-[#535C57] uppercase">
            Select Language / भाषा चुनें
          </p>
          <div className="max-h-72 overflow-y-auto">
            {SUPPORTED_LANGUAGES.map((item) => {
              const selected = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setLang(item.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                    selected
                      ? "bg-[#073F30] font-bold text-[#FFF8ED]"
                      : "text-[#252A27] hover:bg-[#FFF8ED]"
                  }`}
                >
                  <span className="font-semibold">{item.nativeName}</span>
                  <span
                    className={`text-[11px] ${
                      selected ? "text-[#FFF0DF]" : "text-[#535C57]"
                    }`}
                  >
                    {item.englishName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
