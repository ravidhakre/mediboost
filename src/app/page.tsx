import { LandingPageClient } from "@/components/LandingPageClient";
import { SiteShell } from "@/components/SiteShell";
import { calculateFromSettings, calculatePartialPayment } from "@/lib/pricing";
import {
  getFeaturedComboProduct,
  getSiteSettings,
  listFaqs,
  listProducts,
  listPublishedReviews,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const allProducts = listProducts({ includeHidden: false });
  const comboProduct = getFeaturedComboProduct();
  const individualProducts = allProducts.filter(
    (p) => p.category === "individual"
  );
  const pricing = calculateFromSettings(settings.pricing, 1);
  const partialPreview = calculatePartialPayment(
    pricing.totalSellingPaisa,
    settings.payment
  );
  const faqs = listFaqs(false);
  const reviews = listPublishedReviews();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  // Genuine Product JSON-LD structured data (never fabricates ratings or certifications)
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: comboProduct.name,
    description: comboProduct.description,
    image: [
      `${siteUrl}${comboProduct.imageUrl}`,
      `${siteUrl}${settings.hero.imageUrl}`,
    ],
    brand: {
      "@type": "Brand",
      name: "STAMINA BOOST",
    },
    category: "Men's Wellness & Lifestyle",
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/checkout`,
      priceCurrency: "INR",
      price: pricing.unitSelling.toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability:
        comboProduct.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <LandingPageClient
        settings={settings}
        comboProduct={comboProduct}
        individualProducts={individualProducts}
        pricing={pricing}
        partialPreview={partialPreview}
        faqs={faqs}
        reviews={reviews}
      />
    </SiteShell>
  );
}
