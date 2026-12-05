import { ArrowRight, CheckCircle2, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { calculateFromSettings, formatINRPaisa } from "@/lib/pricing";
import { getSiteSettings, listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about STAMINA BOOST—a men's wellness brand focused on thoughtfully presented Oil, Powder, and Capsules together in one convenient monthly combo pack.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const settings = getSiteSettings();
  const pricing = calculateFromSettings(settings.pricing, 1);
  const items = listProducts({ includeHidden: false }).filter(
    (p) => p.category === "individual"
  );

  return (
    <SiteShell>
      <section className="bg-botanical-mesh py-14 text-[#FFF8ED] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#F47718] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#FFFFFF] uppercase">
            About Stamina Boost
          </span>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-bold text-[#FFFFFF] sm:text-5xl">
            {settings.about.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#FFF8ED]/85 sm:text-lg">
            {settings.about.body}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-2 border-[#E6DAC6] bg-[#FFFFFF] shadow-luxury">
              <Image
                src={settings.about.imageUrl}
                alt="Stamina Boost Men's Wellness Combo"
                fill
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <h2 className="font-serif text-3xl font-bold text-[#073F30]">
              Thoughtfully Designed Around Clarity &amp; Convenience
            </h2>
            <p className="text-sm leading-relaxed text-[#252A27] sm:text-base">
              {settings.about.extendedBody}
            </p>
            <div className="space-y-3">
              {settings.about.values.map((val) => (
                <div
                  key={val.title}
                  className="flex items-start gap-3 rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#F47718]" />
                  <div>
                    <h3 className="font-bold text-[#073F30]">{val.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#535C57]">
                      {val.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Products Included */}
        <div className="mt-16">
          <h2 className="text-center font-serif text-3xl font-bold text-[#073F30]">
            Three Product Formats in One Monthly Pack
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] shadow-sm"
              >
                <div className="relative aspect-square bg-[#FFF8ED]">
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg font-bold text-[#073F30]">
                    {p.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#535C57]">
                    {p.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Business Transparency Block */}
        <div className="mt-14 rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#073F30]">
            Business &amp; Regulatory Transparency
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-bold text-[#073F30] uppercase">
                Legal Entity
              </dt>
              <dd className="mt-1 text-[#535C57]">
                {settings.contact.brandLegalName}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[#073F30] uppercase">
                Registered Address
              </dt>
              <dd className="mt-1 text-[#535C57]">
                {settings.contact.registeredAddress}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[#073F30] uppercase">
                Manufacturer / Marketer
              </dt>
              <dd className="mt-1 text-[#535C57]">
                {settings.contact.manufacturerDetails}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[#073F30] uppercase">
                Applicable Licences
              </dt>
              <dd className="mt-1 text-[#535C57]">
                {settings.contact.licenceDetails}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#F47718] px-8 py-4 text-sm font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow hover:bg-[#DC640C]"
          >
            <ShoppingBag className="h-4 w-4" />
            SHOP MONTHLY COMBO –{" "}
            {formatINRPaisa(pricing.unitSellingPaisa, { forceDecimals: true })}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
