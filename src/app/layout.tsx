import type { Metadata, Viewport } from "next";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getSiteSettings } from "@/lib/repository";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const siteUrl = getSiteUrl();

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
    "Discover the STAMINA BOOST Complete Monthly Men's Wellness Combo featuring Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules in one convenient monthly pack. MRP ₹4,650 | 60.22% OFF | Offer Price ₹1,850.",
  keywords: [
    "Stamina Boost",
    "men's wellness combo",
    "monthly wellness pack",
    "Vigor Botanical Oil",
    "Prana Herbal Blend",
    "Ojas Daily Capsules",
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
      "Vigor Botanical Oil + Prana Herbal Blend + Ojas Daily Capsules. MRP ₹4,650 | 60.22% OFF | Offer Price ₹1,850. Extra 18% OFF Prepaid & 10% OFF Partial COD.",
    images: [
      {
        url: "/images/hero-combo.jpg",
        width: 1200,
        height: 900,
        alt: "STAMINA BOOST Complete Monthly Wellness Combo - Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "STAMINA BOOST | Complete Monthly Men's Wellness Combo",
    description:
      "Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules together in one monthly combo at ₹1,850.",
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
        <LanguageProvider>
          {children}
          <AnalyticsProvider
            gaMeasurementId={analytics.gaMeasurementId}
            metaPixelId={analytics.metaPixelId}
            consentBannerEnabled={analytics.consentBannerEnabled}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}
