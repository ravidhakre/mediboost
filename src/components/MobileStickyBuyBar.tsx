"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { formatINRPaisa, formatPercent } from "@/lib/pricing";
import { useLanguage } from "./LanguageProvider";

interface MobileStickyBuyBarProps {
  unitMrpPaisa: number;
  unitSellingPaisa: number;
  discountPercent: number;
  prepaidTotalPaisa: number;
  bookingPaisa: number;
}

export function MobileStickyBuyBar({
  unitMrpPaisa,
  unitSellingPaisa,
  discountPercent,
  prepaidTotalPaisa,
  bookingPaisa,
}: MobileStickyBuyBarProps) {
  const pathname = usePathname();
  const { t } = useLanguage();

  // Hide on checkout and admin routes
  if (pathname?.startsWith("/checkout") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Quick Buy Monthly Combo"
      className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-[#F47718]/40 bg-[#FFFFFF]/98 px-3.5 py-2.5 shadow-[0_-10px_30px_rgba(7,63,48,0.18)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-2.5">
        <div className="min-w-0 tabular-nums">
          <div className="flex items-center gap-1.5">
            <span className="font-sans text-xl font-extrabold tracking-tight text-[#073F30]">
              {formatINRPaisa(unitSellingPaisa)}
            </span>
            <span className="text-xs font-semibold text-[#535C57] line-through">
              {formatINRPaisa(unitMrpPaisa)}
            </span>
            <span className="rounded-md bg-[#FFF0DF] px-1.5 py-0.5 text-[10px] font-extrabold text-[#F47718]">
              {formatPercent(discountPercent)} OFF
            </span>
          </div>
          <p className="truncate text-[10px] font-semibold text-[#145B43]">
            {formatINRPaisa(prepaidTotalPaisa)} Online &bull;{" "}
            {formatINRPaisa(bookingPaisa)} Booking &bull; COD
          </p>
        </div>

        <Link
          href="/checkout"
          onClick={() =>
            trackEvent("shop_now_click", {
              source: "global_mobile_sticky_bar",
              selling_price: unitSellingPaisa / 100,
            })
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#F47718] px-4 py-3 text-xs font-extrabold tracking-wide text-[#FFFFFF] uppercase shadow-orange-glow transition active:scale-95"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>{t.cta.buyNow}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
