"use client";

import { ArrowRight, Globe, Menu, PackageCheck, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { BrandLogo } from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { LanguageSelector } from "./LanguageSelector";

interface HeaderProps {
  promoStrip: string;
}

export function Header({ promoStrip }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.about, href: "/#about-product" },
    { label: t.nav.combo, href: "/#our-combo" },
    { label: t.nav.benefits, href: "/#benefits" },
    { label: t.nav.howToUse, href: "/#how-to-use" },
    { label: t.nav.faqs, href: "/#faqs" },
    { label: t.nav.contact, href: "/contact" },
  ];

  const handleShopClick = (source: string) => {
    trackEvent("shop_now_click", { source });
    setMobileOpen(false);
  };

  const activePromo = lang === "en" ? promoStrip : t.promoStrip;

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Slim Top Promotional Strip */}
      <div className="bg-[#073F30] px-3 py-2 text-center text-[11px] font-medium tracking-wide text-[#FFF8ED] sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
          <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#F47718]" />
          <p className="truncate sm:whitespace-normal">{activePromo}</p>
          <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[#F47718] sm:inline-block" />
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <div className="border-b border-[#E6DAC6] bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          {/* Logo */}
          <div className="shrink-0">
            <div className="hidden sm:block">
              <BrandLogo variant="dark" />
            </div>
            <div className="sm:hidden">
              <BrandLogo variant="dark" compact />
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-0.5 xl:flex"
          >
            {navLinks.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : item.href === pathname;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#FFF8ED] font-semibold text-[#073F30]"
                      : "text-[#073F30]/85 hover:bg-[#FFF8ED] hover:text-[#073F30]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right CTAs + Indian Language Selector */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <LanguageSelector />
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DAC6] px-3 py-2 text-xs font-semibold text-[#073F30] transition hover:border-[#073F30] hover:bg-[#FFF8ED]"
            >
              <PackageCheck className="h-3.5 w-3.5 text-[#F47718]" />
              {t.nav.trackOrder}
            </Link>
            <Link
              href="/checkout"
              onClick={() => handleShopClick("header_desktop")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F47718] px-5 py-2.5 text-sm font-extrabold tracking-wide text-[#FFFFFF] shadow-orange-glow transition hover:bg-[#DC640C]"
            >
              <ShoppingBag className="h-4 w-4" />
              {t.nav.shopNow}
            </Link>
          </div>

          {/* Mobile Visible Language Selector + Order Now + Drawer Toggle */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <LanguageSelector compact />
            <Link
              href="/checkout"
              onClick={() => handleShopClick("header_mobile")}
              className="inline-flex items-center gap-1 rounded-xl bg-[#F47718] px-3 py-2 text-[11px] font-extrabold tracking-wide text-[#FFFFFF] shadow-sm transition hover:bg-[#DC640C]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{t.cta.buyNow}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DAC6] bg-[#FFF8ED] text-[#073F30] transition hover:border-[#073F30]"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#073F30]/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-[#FFF8ED] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6DAC6] bg-[#FFFFFF] px-5 py-4">
              <BrandLogo variant="dark" compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6DAC6] text-[#073F30]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4">
              {/* Quick Indian Language Picker inside Drawer */}
              <div className="mb-4 rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#073F30] uppercase">
                  <Globe className="h-3.5 w-3.5 text-[#F47718]" />
                  Choose Language / भाषा चुनें
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SUPPORTED_LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLang(item.code)}
                      className={`rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                        lang === item.code
                          ? "bg-[#073F30] text-[#FFF8ED]"
                          : "bg-[#FFF8ED] text-[#252A27] hover:bg-[#FFF0DF]"
                      }`}
                    >
                      {item.nativeName}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="space-y-1">
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-[#073F30] transition hover:bg-[#FFFFFF]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-[#F47718]" />
                    </Link>
                  </li>
                ))}
                <li className="pt-2">
                  <Link
                    href="/track-order"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#E6DAC6] bg-[#FFFFFF] px-4 py-3 text-sm font-semibold text-[#073F30]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <PackageCheck className="h-4 w-4 text-[#F47718]" />
                      {t.nav.trackOrder}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#073F30]" />
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="border-t border-[#E6DAC6] bg-[#FFFFFF] p-4">
              <Link
                href="/checkout"
                onClick={() => handleShopClick("mobile_drawer")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F47718] px-5 py-3.5 text-sm font-extrabold tracking-wide text-[#FFFFFF] shadow-orange-glow"
              >
                <ShoppingBag className="h-4 w-4" />
                {t.cta.getComboNow}
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
