import { NextResponse } from "next/server";
import { getGatewayPublicConfig } from "@/lib/payment-gateway";
import { calculateFromSettings, calculatePartialPayment } from "@/lib/pricing";
import {
  getFeaturedComboProduct,
  getSiteSettings,
  listFaqs,
  listProducts,
  listPublishedReviews,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = getSiteSettings();
    const products = listProducts({ includeHidden: false });
    const comboProduct = getFeaturedComboProduct();
    const pricingBreakdown = calculateFromSettings(settings.pricing, 1);
    const partialBreakdown = calculatePartialPayment(
      pricingBreakdown.totalSellingPaisa,
      settings.payment
    );
    const faqs = listFaqs(false);
    const reviews = listPublishedReviews();
    const gateway = getGatewayPublicConfig();

    return NextResponse.json({
      settings,
      products,
      comboProduct,
      pricingBreakdown,
      partialBreakdown,
      faqs,
      reviews,
      gateway,
    });
  } catch (err) {
    console.error("[GET /api/storefront]", err);
    return NextResponse.json(
      { error: "Unable to load storefront configuration." },
      { status: 500 }
    );
  }
}
