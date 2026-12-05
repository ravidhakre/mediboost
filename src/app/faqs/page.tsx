import { ArrowRight, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SiteShell } from "@/components/SiteShell";
import { listFaqs } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Find clear answers about the STAMINA BOOST Complete Monthly Combo, pricing, COD, partial payment, delivery timelines, and order tracking.",
  alternates: { canonical: "/faqs" },
};

export default function FaqsPage() {
  const faqs = listFaqs(false);

  return (
    <SiteShell>
      <section className="bg-botanical-mesh py-12 text-[#FFF8ED] sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="inline-block rounded-full bg-[#F47718] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#FFFFFF] uppercase">
            Help Center
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#FFFFFF] sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2.5 text-sm text-[#FFF8ED]/80 sm:text-base">
            Clear answers about products, pricing, COD, partial payment,
            delivery, returns, and support.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <FaqAccordion faqs={faqs} />

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#F47718] px-7 py-3.5 text-sm font-extrabold text-[#FFFFFF] uppercase shadow-orange-glow hover:bg-[#DC640C]"
          >
            <ShoppingBag className="h-4 w-4" />
            Shop Monthly Combo
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-2xl border border-[#073F30] px-6 py-3.5 text-sm font-bold text-[#073F30] hover:bg-[#073F30] hover:text-[#FFF8ED]"
          >
            Still Have Questions? Contact Us
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
