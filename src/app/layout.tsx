import type { Metadata, Viewport } from "next";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { getSiteSettings } from "@/lib/repository";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#073F30",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "STAMINA BOOST | Complete Monthly Men's Wellness Combo",
    template: "%s | STAMINA BOOST",
  },
  description:
    "Discover the STAMINA BOOST Complete Monthly Men's Wellness Combo featuring Wellness Oil, Herbal Powder, and Capsules in one convenient monthly pack. Transparent pricing, COD, Prepaid & Partial Payment.",
  keywords: [
    "Stamina Boost",
    "men's wellness combo",
    "monthly wellness pack",
    "wellness oil",
    "herbal powder",
    "wellness capsules",
    "India D2C wellness",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/images/logo/stamina-boost-mark.svg",
    shortcut: "/images/logo/stamina-boost-mark.svg",
    apple: "/images/logo/stamina-boost-mark.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "STAMINA BOOST",
    title: "STAMINA BOOST | Complete Monthly Men's Wellness Combo",
    description:
      "Oil + Powder + Capsules in one thoughtfully presented monthly wellness combo pack. MRP ₹3,179 | 70% OFF | Offer Price ₹953.70.",
    images: [
      {
        url: "/images/hero-combo.jpg",
        width: 1200,
        height: 900,
        alt: "STAMINA BOOST Complete Monthly Wellness Combo - Oil, Powder and Capsules",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "STAMINA BOOST | Complete Monthly Men's Wellness Combo",
    description:
      "Wellness Oil, Herbal Powder, and Capsules together in one convenient monthly combo pack.",
    images: ["/images/hero-combo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let analytics = {
    gaMeasurementId: "",
    metaPixelId: "",
    consentBannerEnabled: true,
  };
  try {
    analytics = getSiteSettings().analytics;
  } catch {
    // Fallback cleanly during static metadata phases
  }

  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FFF8ED] text-[#252A27] antialiased selection:bg-[#F47718]/20 selection:text-[#073F30]">
        {children}
        <AnalyticsProvider
          gaMeasurementId={analytics.gaMeasurementId}
          metaPixelId={analytics.metaPixelId}
          consentBannerEnabled={analytics.consentBannerEnabled}
        />
      </body>
    </html>
  );
}
