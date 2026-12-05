import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";
import { getPolicyBySlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const policy = getPolicyBySlug("cancellation-policy");
  return {
    title: policy?.title || "Cancellation Policy",
    description: policy?.metaDescription || "STAMINA BOOST Cancellation Policy.",
    alternates: { canonical: "/cancellation-policy" },
  };
}

export default function CancellationPolicyPage() {
  return <PolicyPageView slug="cancellation-policy" />;
}
