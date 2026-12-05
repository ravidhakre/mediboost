import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";
import { getPolicyBySlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const policy = getPolicyBySlug("disclaimer");
  return {
    title: policy?.title || "Disclaimer",
    description: policy?.metaDescription || "STAMINA BOOST Product Disclaimer.",
    alternates: { canonical: "/disclaimer" },
  };
}

export default function DisclaimerPage() {
  return <PolicyPageView slug="disclaimer" />;
}
