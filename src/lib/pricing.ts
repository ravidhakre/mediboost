import type { PaymentMethod, PaymentSettings, PricingSettings } from "./types";

export function rupeesToPaisa(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees < 0) return 0;
  return Math.round(rupees * 100);
}

export function paisaToRupees(paisa: number): number {
  if (!Number.isFinite(paisa)) return 0;
  return Number((paisa / 100).toFixed(2));
}

/**
 * Computes exact discount percentage from MRP and Selling Price (up to 2 decimals).
 * Example: MRP 4650, Selling 1850 -> 60.22
 */
export function computeDiscountPercent(
  mrpRupees: number,
  sellingRupees: number
): number {
  if (!Number.isFinite(mrpRupees) || mrpRupees <= 0) return 0;
  const clampedSelling = Math.max(0, Math.min(mrpRupees, sellingRupees));
  const raw = ((mrpRupees - clampedSelling) / mrpRupees) * 100;
  return Number(raw.toFixed(2));
}

export function formatPercent(percent: number): string {
  const rounded = Number((percent || 0).toFixed(2));
  return `${rounded}%`;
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
  unitMrp: number;
  unitSelling: number;
  unitSavings: number;
  totalMrp: number;
  totalSelling: number;
  totalSavings: number;
}

/**
 * Dynamically calculates selling price, discount %, and savings.
 * When `explicitSellingPrice` is supplied (e.g., MRP ₹4,650 and Selling Price ₹1,850),
 * the selling price is preserved exactly without rounding drift and discount % is
 * computed automatically (60.22%).
 */
export function calculatePricing(
  mrpRupees: number,
  discountPercent: number,
  quantity = 1,
  offerActive = true,
  explicitSellingPrice?: number
): CalculatedPricing {
  const safeQty = Math.max(1, Math.min(20, Math.floor(quantity || 1)));
  const unitMrpPaisa = rupeesToPaisa(mrpRupees);

  let unitSellingPaisa: number;
  let effectiveDiscount: number;

  if (!offerActive) {
    unitSellingPaisa = unitMrpPaisa;
    effectiveDiscount = 0;
  } else if (
    explicitSellingPrice !== undefined &&
    Number.isFinite(explicitSellingPrice) &&
    explicitSellingPrice > 0 &&
    explicitSellingPrice <= mrpRupees
  ) {
    unitSellingPaisa = rupeesToPaisa(explicitSellingPrice);
    effectiveDiscount = computeDiscountPercent(mrpRupees, explicitSellingPrice);
  } else {
    effectiveDiscount = Math.max(0, Math.min(95, Number(discountPercent) || 0));
    unitSellingPaisa = Math.round(
      (unitMrpPaisa * (100 - effectiveDiscount)) / 100
    );
  }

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
    pricing.offerActive,
    pricing.sellingPrice
  );
}

export interface PaymentMethodPricingBreakdown {
  method: PaymentMethod;
  baseTotalPaisa: number;
  extraDiscountPercent: number;
  extraDiscountPaisa: number;
  finalOrderTotalPaisa: number;
  payableOnlineNowPaisa: number;
  remainingBalancePaisa: number;
  collectionMethod: string;
}

/**
 * Server-authoritative payment method pricing:
 * - COD: 0% extra discount -> full base price (₹1,850 × qty) payable on delivery.
 * - Prepaid: 18% additional discount on ₹1,850 -> ₹1,517 × qty payable online.
 * - Partial: 10% additional discount on ₹1,850 -> ₹1,665 × qty total, ₹100 online booking + remaining on COD.
 */
export function calculatePaymentMethodPricing(
  baseTotalSellingPaisa: number,
  method: PaymentMethod,
  paymentSettings: PaymentSettings
): PaymentMethodPricingBreakdown {
  if (method === "prepaid") {
    const extraDiscountPercent = Math.max(
      0,
      Math.min(80, Number(paymentSettings.prepaidDiscountPercent) || 0)
    );
    const extraDiscountPaisa = Math.round(
      (baseTotalSellingPaisa * extraDiscountPercent) / 100
    );
    const finalOrderTotalPaisa = Math.max(
      100,
      baseTotalSellingPaisa - extraDiscountPaisa
    );
    return {
      method,
      baseTotalPaisa: baseTotalSellingPaisa,
      extraDiscountPercent,
      extraDiscountPaisa,
      finalOrderTotalPaisa,
      payableOnlineNowPaisa: finalOrderTotalPaisa,
      remainingBalancePaisa: 0,
      collectionMethod: "Full Prepaid Online Payment",
    };
  }

  if (method === "partial") {
    const extraDiscountPercent = Math.max(
      0,
      Math.min(80, Number(paymentSettings.partialDiscountPercent) || 0)
    );
    const extraDiscountPaisa = Math.round(
      (baseTotalSellingPaisa * extraDiscountPercent) / 100
    );
    const finalOrderTotalPaisa = Math.max(
      200,
      baseTotalSellingPaisa - extraDiscountPaisa
    );

    const minAdvancePaisa = rupeesToPaisa(
      Math.max(1, paymentSettings.partialMinAdvance || 1)
    );
    let rawAdvancePaisa: number;
    if (paymentSettings.partialAdvanceType === "percentage") {
      const pct = Math.max(1, Math.min(99, paymentSettings.partialAdvanceValue));
      rawAdvancePaisa = Math.round((finalOrderTotalPaisa * pct) / 100);
    } else {
      rawAdvancePaisa = rupeesToPaisa(paymentSettings.partialAdvanceValue);
    }

    const maxPartialPaisa = Math.max(100, finalOrderTotalPaisa - 100);
    const payableOnlineNowPaisa = Math.min(
      maxPartialPaisa,
      Math.max(minAdvancePaisa, rawAdvancePaisa)
    );
    const remainingBalancePaisa = Math.max(
      0,
      finalOrderTotalPaisa - payableOnlineNowPaisa
    );

    return {
      method,
      baseTotalPaisa: baseTotalSellingPaisa,
      extraDiscountPercent,
      extraDiscountPaisa,
      finalOrderTotalPaisa,
      payableOnlineNowPaisa,
      remainingBalancePaisa,
      collectionMethod:
        paymentSettings.remainingCollectionMethod ||
        "Remaining balance payable via Cash on Delivery upon delivery.",
    };
  }

  // Cash on Delivery (0% extra discount — exact base price ₹1,850 × qty)
  return {
    method: "cod",
    baseTotalPaisa: baseTotalSellingPaisa,
    extraDiscountPercent: 0,
    extraDiscountPaisa: 0,
    finalOrderTotalPaisa: baseTotalSellingPaisa,
    payableOnlineNowPaisa: 0,
    remainingBalancePaisa: baseTotalSellingPaisa,
    collectionMethod:
      paymentSettings.codNote || "Pay the full order amount via Cash on Delivery.",
  };
}

export interface PartialPaymentBreakdown {
  totalPaisa: number;
  extraDiscountPercent: number;
  extraDiscountPaisa: number;
  advancePaisa: number;
  remainingPaisa: number;
  totalRupees: number;
  advanceRupees: number;
  remainingRupees: number;
  collectionMethod: string;
}

/**
 * Convenience wrapper for Partial Payment preview (applies partial extra discount + booking amount).
 */
export function calculatePartialPayment(
  baseTotalSellingPaisa: number,
  paymentSettings: PaymentSettings
): PartialPaymentBreakdown {
  const b = calculatePaymentMethodPricing(
    baseTotalSellingPaisa,
    "partial",
    paymentSettings
  );
  return {
    totalPaisa: b.finalOrderTotalPaisa,
    extraDiscountPercent: b.extraDiscountPercent,
    extraDiscountPaisa: b.extraDiscountPaisa,
    advancePaisa: b.payableOnlineNowPaisa,
    remainingPaisa: b.remainingBalancePaisa,
    totalRupees: paisaToRupees(b.finalOrderTotalPaisa),
    advanceRupees: paisaToRupees(b.payableOnlineNowPaisa),
    remainingRupees: paisaToRupees(b.remainingBalancePaisa),
    collectionMethod: b.collectionMethod,
  };
}

/**
 * Formats an INR amount consistently.
 * Preserves exact decimals whenever non-zero, and optionally forces 2 decimals.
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
