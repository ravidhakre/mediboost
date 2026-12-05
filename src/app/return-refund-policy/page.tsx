import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";
import { getPolicyBySlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const policy = getPolicyBySlug("return-refund-policy");
  return {
    title: policy?.title || "Return & Refund Policy",
    description:
      policy?.metaDescription || "STAMINA BOOST Return & Refund Policy.",
    alternates: { canonical: "/return-refund-policy" },
  };
}

export default function ReturnRefundPolicyPage() {
  return <PolicyPageView slug="return-refund-policy" />;
}
