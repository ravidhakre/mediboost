import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";
import { SiteShell } from "@/components/SiteShell";
import { getGatewayPublicConfig } from "@/lib/payment-gateway";
import {
  getFeaturedComboProduct,
  getSiteSettings,
  listProducts,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Order the STAMINA BOOST Complete Monthly Combo (Vigor Botanical Oil + Prana Herbal Blend + Ojas Daily Capsules) with Extra 18% OFF Prepaid, ₹100 Booking Partial COD, or Cash on Delivery.",
  alternates: { canonical: "/checkout" },
};

export default function CheckoutPage() {
  const settings = getSiteSettings();
  const comboProduct = getFeaturedComboProduct();
  const individualProducts = listProducts({ includeHidden: false }).filter(
    (p) => p.category === "individual"
  );
  const gateway = getGatewayPublicConfig();

  return (
    <SiteShell>
      <CheckoutClient
        settings={settings}
        comboProduct={comboProduct}
        individualProducts={individualProducts}
        gateway={gateway}
      />
    </SiteShell>
  );
}
