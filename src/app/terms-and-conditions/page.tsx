import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";
import { getPolicyBySlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const policy = getPolicyBySlug("terms-and-conditions");
  return {
    title: policy?.title || "Terms & Conditions",
    description: policy?.metaDescription || "STAMINA BOOST Terms & Conditions.",
    alternates: { canonical: "/terms-and-conditions" },
  };
}

export default function TermsPage() {
  return <PolicyPageView slug="terms-and-conditions" />;
}
