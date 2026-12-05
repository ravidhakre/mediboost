import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";
import { getPolicyBySlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const policy = getPolicyBySlug("shipping-policy");
  return {
    title: policy?.title || "Shipping & Delivery Policy",
    description:
      policy?.metaDescription || "STAMINA BOOST Shipping & Delivery Policy.",
    alternates: { canonical: "/shipping-policy" },
  };
}

export default function ShippingPolicyPage() {
  return <PolicyPageView slug="shipping-policy" />;
}
