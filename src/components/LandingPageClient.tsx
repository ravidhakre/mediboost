"use client";

import {
  ArrowRight,
  BadgePercent,
  CalendarCheck,
  Check,
  CheckCircle2,
  CreditCard,
  Headphones,
  Info,
  Layers,
  Lock,
  Package,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  type CalculatedPricing,
  formatINRPaisa,
  type PartialPaymentBreakdown,
} from "@/lib/pricing";
import type {
  CustomerReview,
  FaqItem,
  Product,
  PromoBannerItem,
  SiteSettingsBundle,
} from "@/lib/types";
import { FaqAccordion } from "./FaqAccordion";
import { ReviewsSection } from "./ReviewsSection";

interface LandingPageClientProps {
  settings: SiteSettingsBundle;
  comboProduct: Product;
  individualProducts: Product[];
  pricing: CalculatedPricing;
  partialPreview: PartialPaymentBreakdown;
  faqs: FaqItem[];
  reviews: CustomerReview[];
}

function BenefitIcon({ name }: { name: string }) {
  const cls = "h-6 w-6 text-[#073F30]";
  switch (name) {
    case "package":
      return <Package className={cls} />;
    case "layers":
      return <Layers className={cls} />;
    case "calendar":
      return <CalendarCheck className={cls} />;
    case "shield":
      return <ShieldCheck className={cls} />;
    case "truck":
      return <Truck className={cls} />;
    case "credit-card":
      return <CreditCard className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

function PromoBannerCard({
  banner,
  onCtaClick,
}: {
  banner: PromoBannerItem;
  onCtaClick: (id: string) => void;
}) {
  const themeClasses: Record<PromoBannerItem["theme"], string> = {
    forest: "bg-[#073F30] text-[#FFF8ED] border-[#145B43]",
    emerald: "bg-[#145B43] text-[#FFF8ED] border-[#073F30]",
    charcoal: "bg-[#252A27] text-[#FFF8ED] border-[#073F30]",
    warm: "bg-gradient-to-br from-[#073F30] via-[#0E4D3B] to-[#145B43] text-[#FFF8ED] border-[#F47718]/40",
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border shadow-luxury ${themeClasses[banner.theme]}`}
    >
      <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F47718] px-3.5 py-1 text-[11px] font-extrabold tracking-widest text-[#FFFFFF] uppercase shadow-sm">
            <Tag className="h-3 w-3" />
            {banner.eyebrow}
          </span>
          <h3 className="mt-4 font-serif text-2xl font-bold leading-tight text-[#FFFFFF] sm:text-3xl">
            {banner.title}
          </h3>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#FFF8ED]/80">
            {banner.subtitle}
          </p>
          <div className="mt-6">
            <Link
              href={banner.ctaHref}
              onClick={() => onCtaClick(banner.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F47718] px-5 py-3 text-xs font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow transition hover:bg-[#DC640C]"
            >
              {banner.ctaText}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#FFF8ED]/15 bg-[#042B20]">
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingPageClient({
  settings,
  comboProduct,
  individualProducts,
  pricing,
  partialPreview,
  faqs,
  reviews,
}: LandingPageClientProps) {
  useEffect(() => {
    trackEvent("landing_page_view", {
      product: comboProduct.slug,
      selling_price: pricing.unitSelling,
    });
  }, [comboProduct.slug, pricing.unitSelling]);

  const mrpFormatted = formatINRPaisa(pricing.unitMrpPaisa);
  const sellingFormatted = formatINRPaisa(pricing.unitSellingPaisa, {
    forceDecimals: true,
  });
  const savingsFormatted = formatINRPaisa(pricing.unitSavingsPaisa, {
    forceDecimals: true,
  });

  const handleShopClick = (source: string) => {
    trackEvent("shop_now_click", {
      source,
      selling_price: pricing.unitSelling,
    });
  };

  const banners = settings.banners;

  return (
    <div className="pb-20 lg:pb-0">
      {/* ================================================================= */}
      {/* PHASE 4: HERO SECTION                                             */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-ivory-glow pb-12 pt-8 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F47718]/30 bg-[#FFF0DF] px-4 py-1.5 text-xs font-extrabold tracking-[0.18em] text-[#073F30] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#F47718]" />
                {settings.hero.label}
              </div>

              <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-[#073F30] sm:text-5xl lg:text-[54px]">
                {settings.hero.heading}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#535C57] sm:text-lg">
                {settings.hero.subheading}
              </p>

              {/* Supporting Features */}
              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {settings.hero.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 text-sm font-semibold text-[#252A27]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#073F30] text-[#FFF8ED]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Promotional Pricing Card (Exact MRP ₹3,179 | 70% OFF | ₹953.70 | Save ₹2,225.30) */}
              <div className="mt-7 rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 shadow-luxury">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0E6D6] pb-3">
                  <span className="text-xs font-bold tracking-wider text-[#145B43] uppercase">
                    Complete Monthly Combo (1 Month Pack)
                  </span>
                  {pricing.discountPercent > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F47718] px-3 py-1 text-xs font-extrabold text-[#FFFFFF]">
                      <BadgePercent className="h-3.5 w-3.5" />
                      {pricing.discountPercent}% OFF
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2 tabular-nums">
                  <div>
                    <span className="block text-[11px] font-semibold tracking-wider text-[#535C57] uppercase">
                      Offer Price
                    </span>
                    <span className="font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
                      {sellingFormatted}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold tracking-wider text-[#535C57] uppercase">
                      MRP
                    </span>
                    <span className="text-lg font-semibold text-[#535C57] line-through decoration-[#F47718]/80 decoration-2">
                      {mrpFormatted}
                    </span>
                  </div>

                  {pricing.unitSavingsPaisa > 0 && (
                    <div className="rounded-xl bg-[#FFF0DF] px-3.5 py-1.5">
                      <span className="block text-[10px] font-bold tracking-wider text-[#073F30] uppercase">
                        You Save
                      </span>
                      <span className="text-sm font-extrabold text-[#F47718]">
                        {savingsFormatted}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/checkout"
                  onClick={() => handleShopClick("hero_primary")}
                  className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#F47718] px-8 py-4 text-sm font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow transition hover:bg-[#DC640C]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {settings.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#our-combo"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#073F30] bg-transparent px-7 py-3.5 text-sm font-bold tracking-wider text-[#073F30] uppercase transition hover:bg-[#073F30] hover:text-[#FFF8ED]"
                >
                  {settings.hero.secondaryCta}
                </a>
              </div>
            </div>

            {/* RIGHT COLUMN: HERO PRODUCT SHOWCASE */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl lg:max-w-none">
                {/* Decorative Forest & Orange Ambient Halo */}
                <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#073F30]/12 via-transparent to-[#F47718]/18 blur-xl" />

                <div className="relative overflow-hidden rounded-[2rem] border-2 border-[#E6DAC6] bg-[#FFFFFF] p-3 shadow-luxury sm:p-4">
                  {/* Floating Vibrant Orange Offer Badge */}
                  <div className="absolute right-5 top-5 z-20 flex flex-col items-center justify-center rounded-2xl bg-[#F47718] px-4 py-2.5 text-center text-[#FFFFFF] shadow-orange-glow sm:right-7 sm:top-7">
                    <span className="text-[10px] font-bold tracking-widest uppercase opacity-90">
                      Special Offer
                    </span>
                    <span className="text-sm font-extrabold tracking-wide sm:text-base">
                      {settings.hero.badgeText}
                    </span>
                  </div>

                  {/* Product Studio Hero Visual */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-[#FFF8ED]">
                    <Image
                      src={settings.hero.imageUrl}
                      alt="STAMINA BOOST Complete Monthly Combo featuring Wellness Oil, Herbal Powder, and Capsules"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>

                  {/* Product Tags Under Visual */}
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {[
                      { name: "Wellness Oil", sub: "Dark Green Bottle" },
                      { name: "Herbal Powder", sub: "Sealed Jar" },
                      { name: "Capsules", sub: "Monthly Pack" },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="rounded-xl bg-[#FFF8ED] px-2.5 py-2"
                      >
                        <p className="text-xs font-bold text-[#073F30]">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#535C57]">{item.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Promotional Ribbon */}
        <div className="mt-10 bg-[#073F30] py-3.5 text-center sm:mt-14">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 text-xs font-extrabold tracking-[0.2em] text-[#FFF8ED] uppercase sm:text-sm">
            <span className="text-[#F47718]">&diams;</span>
            <span>{settings.hero.ribbonText}</span>
            <span className="hidden text-[#F47718] sm:inline">&diams;</span>
            <span className="hidden text-[#FFF0DF] sm:inline">
              MRP {mrpFormatted} &rarr; OFFER PRICE {sellingFormatted}
            </span>
            <span className="text-[#F47718]">&diams;</span>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 5 (PART 1): PROMOTIONAL BANNERS 1 & 2                       */}
      {/* ================================================================= */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {banners.slice(0, 2).map((banner) => (
              <PromoBannerCard
                key={banner.id}
                banner={banner}
                onCtaClick={(id) => handleShopClick(`promo_${id}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 6: PRODUCT COMBO SHOWCASE                                   */}
      {/* ================================================================= */}
      <section id="our-combo" className="scroll-mt-24 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              3-In-1 Monthly Pack
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
              Discover Your Complete Monthly Combo
            </h2>
            <p className="mt-3 text-base text-[#535C57]">
              Three product formats together in one convenient monthly pack.
            </p>
          </div>

          {/* 3 Individual Product Cards */}
          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {individualProducts.map((product, index) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] shadow-luxury transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#FFF8ED]">
                  <span className="absolute left-4 top-4 z-10 rounded-full bg-[#073F30] px-3 py-1 text-[11px] font-bold tracking-wider text-[#FFF8ED] uppercase">
                    Item 0{index + 1}
                  </span>
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-xl font-bold text-[#073F30]">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#F47718]">
                    {product.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#535C57]">
                    {product.description}
                  </p>

                  <div className="mt-5 space-y-2.5 rounded-2xl bg-[#FFF8ED] p-4 text-xs">
                    <div>
                      <span className="font-bold text-[#073F30] uppercase">
                        Quantity:{" "}
                      </span>
                      <span className="text-[#535C57]">
                        {product.quantityLabel}
                      </span>
                    </div>
                    <div className="border-t border-[#E6DAC6] pt-2">
                      <span className="font-bold text-[#073F30] uppercase">
                        Ingredients:{" "}
                      </span>
                      <span className="text-[#535C57]">
                        {product.ingredients}
                      </span>
                    </div>
                    <div className="border-t border-[#E6DAC6] pt-2">
                      <span className="font-bold text-[#073F30] uppercase">
                        Usage Information:{" "}
                      </span>
                      <span className="text-[#535C57]">
                        {product.usageInstructions}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Highlighted Complete Combo Pack Callout */}
          <div className="mt-12 overflow-hidden rounded-[2rem] border-2 border-[#073F30] bg-botanical-mesh text-[#FFF8ED] shadow-luxury">
            <div className="grid grid-cols-1 items-center gap-8 p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-5">
                <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-[#FFF8ED]/20 bg-[#FFF8ED]">
                  <Image
                    src={comboProduct.imageUrl}
                    alt={comboProduct.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#F47718] px-3.5 py-1 text-xs font-extrabold text-[#FFFFFF]">
                    ALL 3 INCLUDED
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7">
                <span className="inline-block rounded-full border border-[#F47718]/50 bg-[#F47718]/15 px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
                  Complete 1-Month Bundle
                </span>
                <h3 className="mt-4 font-serif text-3xl font-bold text-[#FFFFFF] sm:text-4xl">
                  GET THE COMPLETE MONTHLY COMBO
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#FFF8ED]/85 sm:text-base">
                  {comboProduct.description}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    "Stamina Boost Oil",
                    "Stamina Boost Powder",
                    "Stamina Boost Capsules",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-xl border border-[#FFF8ED]/15 bg-[#145B43]/55 px-3.5 py-2.5 text-xs font-semibold text-[#FFF8ED]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F47718]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link
                    href="/checkout"
                    onClick={() => handleShopClick("combo_highlight")}
                    className="inline-flex items-center gap-2.5 rounded-2xl bg-[#F47718] px-8 py-4 text-sm font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow transition hover:bg-[#DC640C]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    BUY MONTHLY COMBO
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="tabular-nums">
                    <span className="text-xs text-[#FFF8ED]/70 line-through">
                      MRP {mrpFormatted}
                    </span>
                    <span className="ml-2.5 font-serif text-2xl font-bold text-[#FFFFFF]">
                      {sellingFormatted}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 7: PRICING AND OFFER SECTION                                */}
      {/* ================================================================= */}
      <section
        id="pricing-offer"
        className="scroll-mt-24 bg-[#FFFFFF] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              Transparent Pricing
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
              {comboProduct.name}
            </h2>
            <p className="mt-2.5 text-sm text-[#535C57] sm:text-base">
              Exact server-verified pricing with zero hidden fees.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-[2rem] border-2 border-[#073F30]/15 bg-[#FFF8ED] shadow-luxury">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Product Visual + Included Items */}
              <div className="flex flex-col justify-between bg-[#073F30] p-7 text-[#FFF8ED] sm:p-9 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F47718] px-3.5 py-1 text-xs font-extrabold text-[#FFFFFF]">
                      {pricing.discountPercent}% OFF
                    </span>
                    <span className="text-xs font-semibold text-[#FFF0DF]">
                      Pack Duration: {comboProduct.packDuration}
                    </span>
                  </div>

                  <div className="relative mt-5 aspect-square w-full overflow-hidden rounded-2xl border border-[#FFF8ED]/20 bg-[#FFF8ED]">
                    <Image
                      src={comboProduct.imageUrl}
                      alt={comboProduct.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-2 border-t border-[#FFF8ED]/15 pt-5 text-xs">
                  <p className="font-bold tracking-wider text-[#F47718] uppercase">
                    Included Inside Every Pack:
                  </p>
                  <p className="text-[#FFF8ED]/90">
                    1 &times; Stamina Boost Wellness Oil
                  </p>
                  <p className="text-[#FFF8ED]/90">
                    1 &times; Stamina Boost Herbal Powder
                  </p>
                  <p className="text-[#FFF8ED]/90">
                    1 &times; Stamina Boost Capsules
                  </p>
                </div>
              </div>

              {/* Right Pricing Breakdown & CTA */}
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                <div>
                  <span className="text-xs font-bold tracking-[0.2em] text-[#145B43] uppercase">
                    Monthly Wellness Offer
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-bold text-[#073F30] sm:text-3xl">
                    Stamina Boost Complete Monthly Combo
                  </h3>

                  {/* Structured Price Table */}
                  <div className="mt-6 space-y-3 rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 tabular-nums">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#535C57]">Original MRP</span>
                      <span className="font-semibold text-[#535C57] line-through">
                        {mrpFormatted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#535C57]">Promotional Discount</span>
                      <span className="rounded-md bg-[#FFF0DF] px-2.5 py-0.5 font-extrabold text-[#F47718]">
                        {pricing.discountPercent}% OFF
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#535C57]">Total Savings</span>
                      <span className="font-bold text-[#145B43]">
                        {savingsFormatted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#E6DAC6] pt-3.5">
                      <div>
                        <span className="block text-xs font-bold tracking-wider text-[#073F30] uppercase">
                          Selling Price
                        </span>
                        <span className="text-[11px] text-[#535C57]">
                          Pack Duration: {comboProduct.packDuration}
                        </span>
                      </div>
                      <span className="font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
                        {sellingFormatted}
                      </span>
                    </div>
                  </div>

                  {/* Available Payment Options Preview */}
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {settings.payment.codEnabled && (
                      <div className="rounded-xl border border-[#E6DAC6] bg-[#FFFFFF] px-3 py-2.5 text-center">
                        <p className="text-xs font-bold text-[#073F30]">
                          Cash on Delivery
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#535C57]">
                          Pay at delivery
                        </p>
                      </div>
                    )}
                    {settings.payment.prepaidEnabled && (
                      <div className="rounded-xl border border-[#E6DAC6] bg-[#FFFFFF] px-3 py-2.5 text-center">
                        <p className="text-xs font-bold text-[#073F30]">
                          Prepaid Online
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#535C57]">
                          Full {sellingFormatted}
                        </p>
                      </div>
                    )}
                    {settings.payment.partialEnabled && (
                      <div className="rounded-xl border border-[#F47718]/40 bg-[#FFF0DF]/65 px-3 py-2.5 text-center">
                        <p className="text-xs font-bold text-[#073F30]">
                          Partial Payment
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-[#F47718]">
                          Pay {formatINRPaisa(partialPreview.advancePaisa)} now
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-7">
                  <Link
                    href="/checkout"
                    onClick={() => handleShopClick("pricing_section")}
                    className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F47718] px-8 py-4 text-base font-extrabold tracking-wide text-[#FFFFFF] shadow-orange-glow transition hover:bg-[#DC640C] tabular-nums"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    BUY NOW – {sellingFormatted}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <p className="mt-3 text-center text-xs text-[#535C57]">
                    Exact pricing verified on server &bull; Instant Order ID &amp;
                    Tracking
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 8: PRODUCT INFORMATION AND BENEFITS                         */}
      {/* ================================================================= */}
      <section id="benefits" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              Designed Around Clarity
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
              Why Choose Stamina Boost?
            </h2>
            <p className="mt-3 text-base text-[#535C57]">
              Six practical pillars focused on convenience, transparent product
              information, and a smooth ordering experience.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {settings.benefits.map((benefit, idx) => (
              <div
                key={benefit.id}
                className="group rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F47718]/50 hover:shadow-luxury sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#FFF0DF] ring-1 ring-[#F47718]/25 transition group-hover:bg-[#F47718]/15">
                    <BenefitIcon name={benefit.icon} />
                  </div>
                  <span className="font-serif text-2xl font-bold text-[#E6DAC6] tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-[#073F30]">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#535C57]">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 5 (PART 2): PROMOTIONAL BANNERS 3 & 4                       */}
      {/* ================================================================= */}
      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {banners.slice(2, 4).map((banner) => (
              <PromoBannerCard
                key={banner.id}
                banner={banner}
                onCtaClick={(id) => handleShopClick(`promo_${id}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 9: HOW TO USE SECTION                                       */}
      {/* ================================================================= */}
      <section
        id="how-to-use"
        className="scroll-mt-24 bg-[#FFFFFF] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              Simple 3-Step Guide
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
              How to Use Your Monthly Combo
            </h2>
            <p className="mt-3 text-base text-[#535C57]">
              Always follow the verified instructions printed on each physical
              product container.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {settings.howToUse.map((step, i) => {
              const stepImages = [
                "/images/combo-pack.jpg",
                "/images/product-oil.jpg",
                "/images/product-capsules.jpg",
              ];
              return (
                <div
                  key={step.stepNumber}
                  className="relative flex flex-col overflow-hidden rounded-3xl border border-[#E6DAC6] bg-[#FFF8ED] shadow-sm"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-[#FFFFFF]">
                    <Image
                      src={stepImages[i] || "/images/combo-pack.jpg"}
                      alt={step.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-[#073F30] px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#FFF8ED] uppercase shadow-md">
                      <span className="h-2 w-2 rounded-full bg-[#F47718]" />
                      STEP {step.stepNumber}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-xl font-bold text-[#073F30]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#535C57]">
                      {step.description}
                    </p>
                    <div className="mt-auto pt-4">
                      <div className="flex items-start gap-2 rounded-xl border border-[#E6DAC6] bg-[#FFFFFF] p-3 text-xs text-[#145B43]">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F47718]" />
                        <span>{step.note}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 10: ABOUT BRAND SECTION                                     */}
      {/* ================================================================= */}
      <section id="about-product" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[2rem] border-2 border-[#E6DAC6] bg-[#FFFFFF] p-3 shadow-luxury">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem]">
                  <Image
                    src={settings.about.imageUrl}
                    alt="About Stamina Boost Men's Wellness Brand"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
                Our Brand Story
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
                {settings.about.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#252A27]">
                {settings.about.body}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#535C57] sm:text-base">
                {settings.about.extendedBody}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {settings.about.values.map((val) => (
                  <div
                    key={val.title}
                    className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-4"
                  >
                    <h3 className="text-sm font-bold text-[#073F30]">
                      {val.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#535C57]">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/checkout"
                  onClick={() => handleShopClick("about_section")}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#F47718] px-7 py-3.5 text-sm font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow transition hover:bg-[#DC640C]"
                >
                  SHOP NOW
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#073F30] underline decoration-[#F47718] decoration-2 underline-offset-4 hover:text-[#145B43]"
                >
                  Read Full About Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 11: CUSTOMER TRUST & VERIFIED REVIEWS SECTION               */}
      {/* ================================================================= */}
      <section className="bg-[#FFFFFF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              Shop With Confidence
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
              Built on Transparency &amp; Customer Care
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Info,
                title: "Product Information",
                desc: "Honest descriptions, conceptual packaging disclosures, and verified printed-label guidance.",
                href: "/#our-combo",
              },
              {
                icon: Lock,
                title: "Secure Payment",
                desc: "Server-verified Prepaid & Partial online payments plus independent Cash on Delivery.",
                href: "/checkout",
              },
              {
                icon: PackageCheck,
                title: "Order Tracking",
                desc: "Track your Order ID and verified mobile number anytime for live status and balance.",
                href: "/track-order",
              },
              {
                icon: Headphones,
                title: "Customer Support",
                desc: "Dedicated support channels for pre-order queries, cancellations, and delivery help.",
                href: "/contact",
              },
              {
                icon: Truck,
                title: "Shipping Information",
                desc: "Clear pan-India dispatch timelines, protective packaging, and transparent policies.",
                href: "/shipping-policy",
              },
              {
                icon: BadgePercent,
                title: "Transparent Pricing",
                desc: `MRP ${mrpFormatted}, ${pricing.discountPercent}% OFF, exact ${sellingFormatted} price—no silent rounding.`,
                href: "/#pricing-offer",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-start gap-4 rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/70 p-5 transition hover:border-[#073F30]/35 hover:bg-[#FFF8ED]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#073F30] text-[#FFF8ED] transition group-hover:bg-[#F47718]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#073F30]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#535C57]">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Genuine Verified Reviews Section (Zero Fabricated Testimonials) */}
          <ReviewsSection reviews={reviews} />
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 12: FAQ SECTION                                             */}
      {/* ================================================================= */}
      <section id="faqs" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              Questions &amp; Answers
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2.5 text-sm text-[#535C57] sm:text-base">
              Everything you need to know about the Stamina Boost Monthly Combo,
              pricing, payment options, and delivery.
            </p>
          </div>

          <div className="mt-10">
            <FaqAccordion faqs={faqs} />
          </div>

          <div className="mt-10 rounded-3xl bg-botanical-mesh p-7 text-center text-[#FFF8ED] sm:p-10">
            <h3 className="font-serif text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
              Ready to Order Your Monthly Wellness Combo?
            </h3>
            <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#FFF8ED]/80">
              Oil + Powder + Capsules together at {sellingFormatted} (MRP{" "}
              {mrpFormatted}, {pricing.discountPercent}% OFF). Choose COD,
              Prepaid, or Partial Payment at checkout.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/checkout"
                onClick={() => handleShopClick("bottom_cta")}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F47718] px-8 py-4 text-sm font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow transition hover:bg-[#DC640C]"
              >
                <ShoppingBag className="h-4 w-4" />
                ORDER NOW – {sellingFormatted}
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#FFF8ED]/30 px-6 py-4 text-sm font-bold text-[#FFF8ED] transition hover:border-[#F47718] hover:text-[#F47718]"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PHASE 19: STICKY MOBILE SHOP NOW BAR                              */}
      {/* ================================================================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E6DAC6] bg-[#FFFFFF]/95 px-4 py-3 shadow-[0_-8px_24px_rgba(7,63,48,0.12)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="tabular-nums">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-xl font-bold text-[#073F30]">
                {sellingFormatted}
              </span>
              <span className="rounded bg-[#FFF0DF] px-1.5 py-0.5 text-[10px] font-extrabold text-[#F47718]">
                {pricing.discountPercent}% OFF
              </span>
            </div>
            <p className="text-[11px] text-[#535C57]">
              MRP <span className="line-through">{mrpFormatted}</span> &bull; 3-Unit Combo
            </p>
          </div>
          <Link
            href="/checkout"
            onClick={() => handleShopClick("mobile_sticky_bar")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F47718] px-5 py-3 text-xs font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow"
          >
            <ShoppingBag className="h-4 w-4" />
            SHOP NOW
          </Link>
        </div>
      </div>
    </div>
  );
}
