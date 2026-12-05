import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";
import { SiteShell } from "@/components/SiteShell";
import { getGatewayPublicConfig } from "@/lib/payment-gateway";
import { getFeaturedComboProduct, getSiteSettings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Order the STAMINA BOOST Complete Monthly Combo (Oil + Powder + Capsules) with Cash on Delivery, Prepaid Online Payment, or Partial Payment.",
  alternates: { canonical: "/checkout" },
};

export default function CheckoutPage() {
  const settings = getSiteSettings();
  const comboProduct = getFeaturedComboProduct();
  const gateway = getGatewayPublicConfig();

  return (
    <SiteShell>
      <CheckoutClient
        settings={settings}
        comboProduct={comboProduct}
        gateway={gateway}
      />
    </SiteShell>
  );
}
