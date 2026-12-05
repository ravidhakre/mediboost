import React from "react";
import {
  calculateFromSettings,
  calculatePartialPayment,
  calculatePaymentMethodPricing,
} from "@/lib/pricing";
import { getSiteSettings } from "@/lib/repository";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileStickyBuyBar } from "./MobileStickyBuyBar";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const settings = getSiteSettings();
  const pricing = calculateFromSettings(settings.pricing, 1);
  const prepaid = calculatePaymentMethodPricing(
    pricing.totalSellingPaisa,
    "prepaid",
    settings.payment
  );
  const partial = calculatePartialPayment(
    pricing.totalSellingPaisa,
    settings.payment
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8ED] text-[#252A27]">
      <Header promoStrip={settings.pricing.promoStrip} />
      <main className="flex-1">{children}</main>
      <div className="pb-20 lg:pb-0">
        <Footer footer={settings.footer} contact={settings.contact} />
      </div>
      <MobileStickyBuyBar
        unitMrpPaisa={pricing.unitMrpPaisa}
        unitSellingPaisa={pricing.unitSellingPaisa}
        discountPercent={pricing.discountPercent}
        prepaidTotalPaisa={prepaid.finalOrderTotalPaisa}
        bookingPaisa={partial.advancePaisa}
      />
    </div>
  );
}
