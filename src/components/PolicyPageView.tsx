import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicyBySlug, getSiteSettings } from "@/lib/repository";
import { MarkdownContent } from "./MarkdownContent";
import { SiteShell } from "./SiteShell";

const POLICY_LINKS = [
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "terms-and-conditions", label: "Terms & Conditions" },
  { slug: "shipping-policy", label: "Shipping & Delivery Policy" },
  { slug: "cancellation-policy", label: "Cancellation Policy" },
  { slug: "return-refund-policy", label: "Return & Refund Policy" },
  { slug: "disclaimer", label: "Disclaimer" },
];

export function PolicyPageView({ slug }: { slug: string }) {
  const policy = getPolicyBySlug(slug);
  if (!policy) notFound();
  const settings = getSiteSettings();

  return (
    <SiteShell>
      {/* Top Header Banner */}
      <section className="bg-botanical-mesh py-12 text-[#FFF8ED] sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFF0DF] hover:text-[#F47718]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <div className="mt-4 flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
            <FileText className="h-4 w-4" />
            Legal &amp; Store Policy
          </div>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#FFFFFF] sm:text-4xl">
            {policy.title}
          </h1>
          {policy.subtitle && (
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#FFF8ED]/80 sm:text-base">
              {policy.subtitle}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 shadow-xs">
                <h2 className="font-serif text-base font-bold text-[#073F30]">
                  All Legal &amp; Policy Pages
                </h2>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {POLICY_LINKS.map((item) => {
                    const active = item.slug === slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/${item.slug}`}
                          className={`block rounded-xl px-3.5 py-2 font-medium transition ${
                            active
                              ? "bg-[#073F30] font-bold text-[#FFF8ED]"
                              : "text-[#073F30] hover:bg-[#FFF8ED]"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF0DF]/60 p-5 text-xs leading-relaxed text-[#073F30]">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-4 w-4 text-[#F47718]" />
                  Need Assistance?
                </div>
                <p className="mt-2 text-[#535C57]">
                  Support Email: {settings.contact.supportEmail}
                  <br />
                  Support Hours: {settings.contact.supportHours}
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-block font-bold text-[#F47718] underline"
                >
                  Contact Support &rarr;
                </Link>
              </div>
            </div>
          </aside>

          {/* Policy Document Body */}
          <article className="rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-luxury sm:p-10 lg:col-span-8">
            <MarkdownContent content={policy.contentMarkdown} />
            <div className="mt-8 border-t border-[#E6DAC6] pt-4 text-xs text-[#535C57]">
              Last updated:{" "}
              {new Date(policy.updatedAt).toLocaleDateString("en-IN", {
                dateStyle: "long",
              })}
            </div>
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
