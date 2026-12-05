import type { PaymentSettings, PricingSettings } from "./types";

export function rupeesToPaisa(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees < 0) return 0;
  return Math.round(rupees * 100);
}

export function paisaToRupees(paisa: number): number {
  if (!Number.isFinite(paisa)) return 0;
  return Number((paisa / 100).toFixed(2));
}

export interface CalculatedPricing {
  unitMrpPaisa: number;
  discountPercent: number;
  unitSellingPaisa: number;
  unitSavingsPaisa: number;
  quantity: number;
  totalMrpPaisa: number;
  totalSellingPaisa: number;
  totalSavingsPaisa: number;
  // Exact rupee floats (never silently rounded to integers)
  unitMrp: number;
  unitSelling: number;
  unitSavings: number;
  totalMrp: number;
  totalSelling: number;
  totalSavings: number;
}

/**
 * Dynamically calculates selling price & savings from MRP and discount percentage.
 * Default: MRP ₹3,179 and 70% discount -> ₹953.70 selling price, ₹2,225.30 savings.
 * Uses exact integer paisa math and NEVER silently rounds paise away.
 */
export function calculatePricing(
  mrpRupees: number,
  discountPercent: number,
  quantity = 1,
  offerActive = true
): CalculatedPricing {
  const safeQty = Math.max(1, Math.min(20, Math.floor(quantity || 1)));
  const unitMrpPaisa = rupeesToPaisa(mrpRupees);
  const effectiveDiscount = offerActive
    ? Math.max(0, Math.min(95, Number(discountPercent) || 0))
    : 0;

  // Exact calculation: 317900 * (100 - 70) / 100 = 95370 -> ₹953.70
  const unitSellingPaisa = Math.round(
    (unitMrpPaisa * (100 - effectiveDiscount)) / 100
  );
  const unitSavingsPaisa = Math.max(0, unitMrpPaisa - unitSellingPaisa);

  const totalMrpPaisa = unitMrpPaisa * safeQty;
  const totalSellingPaisa = unitSellingPaisa * safeQty;
  const totalSavingsPaisa = unitSavingsPaisa * safeQty;

  return {
    unitMrpPaisa,
    discountPercent: effectiveDiscount,
    unitSellingPaisa,
    unitSavingsPaisa,
    quantity: safeQty,
    totalMrpPaisa,
    totalSellingPaisa,
    totalSavingsPaisa,
    unitMrp: paisaToRupees(unitMrpPaisa),
    unitSelling: paisaToRupees(unitSellingPaisa),
    unitSavings: paisaToRupees(unitSavingsPaisa),
    totalMrp: paisaToRupees(totalMrpPaisa),
    totalSelling: paisaToRupees(totalSellingPaisa),
    totalSavings: paisaToRupees(totalSavingsPaisa),
  };
}

export function calculateFromSettings(
  pricing: PricingSettings,
  quantity = 1
): CalculatedPricing {
  return calculatePricing(
    pricing.mrp,
    pricing.discountPercent,
    quantity,
    pricing.offerActive
  );
}

export interface PartialPaymentBreakdown {
  totalPaisa: number;
  advancePaisa: number;
  remainingPaisa: number;
  totalRupees: number;
  advanceRupees: number;
  remainingRupees: number;
  collectionMethod: string;
}

/**
 * Calculates server-authoritative partial payment advance and remaining balance.
 */
export function calculatePartialPayment(
  totalSellingPaisa: number,
  paymentSettings: PaymentSettings
): PartialPaymentBreakdown {
  const minAdvancePaisa = rupeesToPaisa(
    Math.max(1, paymentSettings.partialMinAdvance || 1)
  );

  let rawAdvancePaisa: number;
  if (paymentSettings.partialAdvanceType === "percentage") {
    const pct = Math.max(1, Math.min(99, paymentSettings.partialAdvanceValue));
    rawAdvancePaisa = Math.round((totalSellingPaisa * pct) / 100);
  } else {
    rawAdvancePaisa = rupeesToPaisa(paymentSettings.partialAdvanceValue);
  }

  // Enforce minimum advance and never exceed (total - 1 rupee) so partial payment remains genuinely partial
  const maxPartialPaisa = Math.max(100, totalSellingPaisa - 100);
  const advancePaisa = Math.min(
    maxPartialPaisa,
    Math.max(minAdvancePaisa, rawAdvancePaisa)
  );
  const remainingPaisa = Math.max(0, totalSellingPaisa - advancePaisa);

  return {
    totalPaisa: totalSellingPaisa,
    advancePaisa,
    remainingPaisa,
    totalRupees: paisaToRupees(totalSellingPaisa),
    advanceRupees: paisaToRupees(advancePaisa),
    remainingRupees: paisaToRupees(remainingPaisa),
    collectionMethod: paymentSettings.remainingCollectionMethod,
  };
}

/**
 * Formats an INR amount consistently.
 * Preserves exact decimals whenever non-zero (e.g., ₹953.70, ₹2,225.30),
 * and optionally forces 2 decimal places when `forceDecimals` is true.
 */
export function formatINRPaisa(
  paisa: number,
  options?: { forceDecimals?: boolean }
): string {
  const safePaisa = Math.round(paisa || 0);
  const hasDecimals = safePaisa % 100 !== 0;
  const rupees = safePaisa / 100;
  const fractionDigits = options?.forceDecimals || hasDecimals ? 2 : 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(rupees);
}

export function formatINRRupees(
  rupees: number,
  options?: { forceDecimals?: boolean }
): string {
  return formatINRPaisa(rupeesToPaisa(rupees), options);
}
