import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ContactSettings, FooterSettings } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";

interface FooterProps {
  footer: FooterSettings;
  contact: ContactSettings;
}

export function Footer({ footer, contact }: FooterProps) {
  return (
    <footer className="bg-[#073F30] text-[#FFF8ED]">
      {/* Subtle Top Orange Accent Line */}
      <div className="h-1 w-full bg-gradient-to-r from-[#073F30] via-[#F47718] to-[#073F30]" />

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* COLUMN 1: BRAND */}
          <div className="space-y-5">
            <BrandLogo variant="light" />
            <p className="text-sm leading-relaxed text-[#FFF8ED]/80">
              {footer.description}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {[
                { label: "Instagram", href: footer.instagramUrl || "#" },
                { label: "Facebook", href: footer.facebookUrl || "#" },
                { label: "YouTube", href: footer.youtubeUrl || "#" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#FFF8ED]/20 bg-[#145B43]/50 px-3 py-1.5 text-xs font-medium text-[#FFF8ED] transition hover:border-[#F47718] hover:text-[#F47718]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* COLUMN 2: QUICK LINKS */}
          <div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-[#FFFFFF]">
              Quick Links
            </h3>
            <div className="mt-2 h-0.5 w-10 bg-[#F47718]" />
            <ul className="mt-5 space-y-3 text-sm text-[#FFF8ED]/80">
              <li>
                <Link href="/" className="transition hover:text-[#F47718]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#F47718]">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/#our-combo"
                  className="transition hover:text-[#F47718]"
                >
                  Our Products
                </Link>
              </li>
              <li>
                <Link
                  href="/#benefits"
                  className="transition hover:text-[#F47718]"
                >
                  Benefits
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="transition hover:text-[#F47718]">
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="font-semibold text-[#F47718] transition hover:text-[#FFF0DF]"
                >
                  Shop Monthly Combo
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMN 3: CUSTOMER SUPPORT */}
          <div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-[#FFFFFF]">
              Customer Support
            </h3>
            <div className="mt-2 h-0.5 w-10 bg-[#F47718]" />
            <ul className="mt-5 space-y-3 text-sm text-[#FFF8ED]/80">
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-[#F47718]"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="transition hover:text-[#F47718]"
                >
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-policy"
                  className="transition hover:text-[#F47718]"
                >
                  Shipping Information
                </Link>
              </li>
              <li>
                <Link
                  href="/contact#support"
                  className="transition hover:text-[#F47718]"
                >
                  Customer Support
                </Link>
              </li>
            </ul>

            <div className="mt-5 space-y-2 rounded-xl border border-[#FFF8ED]/15 bg-[#145B43]/35 p-3.5 text-xs text-[#FFF8ED]/85">
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F47718]" />
                <span className="break-all">{contact.supportEmail}</span>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F47718]" />
                <span>{contact.supportPhone}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F47718]" />
                <span>{contact.registeredAddress}</span>
              </div>
            </div>
          </div>

          {/* COLUMN 4: LEGAL */}
          <div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-[#FFFFFF]">
              Legal &amp; Policies
            </h3>
            <div className="mt-2 h-0.5 w-10 bg-[#F47718]" />
            <ul className="mt-5 space-y-3 text-sm text-[#FFF8ED]/80">
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition hover:text-[#F47718]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="transition hover:text-[#F47718]"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-policy"
                  className="transition hover:text-[#F47718]"
                >
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/cancellation-policy"
                  className="transition hover:text-[#F47718]"
                >
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/return-refund-policy"
                  className="transition hover:text-[#F47718]"
                >
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="transition hover:text-[#F47718]"
                >
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Business Disclosure Bar */}
        <div className="mt-12 border-t border-[#FFF8ED]/15 pt-8">
          <div className="rounded-xl border border-[#FFF8ED]/12 bg-[#042B20]/60 p-4 text-xs leading-relaxed text-[#FFF8ED]/75">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F47718]" />
              <div className="space-y-1">
                <p>{footer.businessNotice}</p>
                <p className="text-[#FFF8ED]/60">
                  Legal Entity: {contact.brandLegalName} &bull; GSTIN:{" "}
                  {contact.gstNumber} &bull; Regulatory Details:{" "}
                  {contact.licenceDetails}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-[#FFF8ED]/65 sm:flex-row">
            <p>{footer.copyrightText}</p>
            <div className="flex items-center gap-4">
              <Link
                href="/track-order"
                className="transition hover:text-[#F47718]"
              >
                Track Order
              </Link>
              <span>&bull;</span>
              <Link
                href="/admin"
                className="transition hover:text-[#F47718]"
              >
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
