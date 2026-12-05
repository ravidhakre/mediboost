import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteShell } from "@/components/SiteShell";
import { TrackOrderClient } from "@/components/TrackOrderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Track your STAMINA BOOST Monthly Combo order status, courier updates, payment status, and remaining balance using your Order ID and mobile number.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#535C57]">
            Loading Order Tracking...
          </div>
        }
      >
        <TrackOrderClient />
      </Suspense>
    </SiteShell>
  );
}
