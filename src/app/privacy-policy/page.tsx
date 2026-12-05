import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";
import { getPolicyBySlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const policy = getPolicyBySlug("privacy-policy");
  return {
    title: policy?.title || "Privacy Policy",
    description: policy?.metaDescription || "STAMINA BOOST Privacy Policy.",
    alternates: { canonical: "/privacy-policy" },
  };
}

export default function PrivacyPolicyPage() {
  return <PolicyPageView slug="privacy-policy" />;
}
