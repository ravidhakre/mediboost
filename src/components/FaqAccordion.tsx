"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { FaqItem } from "@/lib/types";

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
              isOpen
                ? "border-[#073F30]/35 bg-[#FFFFFF] shadow-md"
                : "border-[#E6DAC6] bg-[#FFFFFF]/80 hover:border-[#073F30]/25"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
            >
              <span className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF0DF] text-xs font-bold text-[#F47718] tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-semibold text-[#073F30] sm:text-base">
                  {faq.question}
                </span>
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#F47718] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#F0E6D6] px-5 pb-5 pt-3.5 text-sm leading-relaxed text-[#535C57] sm:px-6 sm:pl-16 sm:text-[15px]">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
