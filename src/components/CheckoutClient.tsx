"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Clock,
  CreditCard,
  FlaskConical,
  Lock,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import type { GatewayPublicConfig } from "@/lib/payment-gateway";
import {
  calculateFromSettings,
  calculatePaymentMethodPricing,
  formatINRPaisa,
  formatPercent,
} from "@/lib/pricing";
import type {
  OrderRecord,
  PaymentMethod,
  Product,
  SiteSettingsBundle,
} from "@/lib/types";
import { INDIAN_STATES } from "@/lib/validation";
import { useLanguage } from "./LanguageProvider";

interface CheckoutClientProps {
  settings: SiteSettingsBundle;
  comboProduct: Product;
  individualProducts: Product[];
  gateway: GatewayPublicConfig;
}

interface PendingPaymentSession {
  order: OrderRecord;
  paymentOrder: {
    gateway: string;
    gatewayOrderId: string;
    amountPaisa: number;
    currency: string;
    isSandbox: boolean;
    publicKey: string | null;
    sandboxCheckoutToken?: string;
  };
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sb-ord-${crypto.randomUUID()}`;
  }
  return `sb-ord-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function CheckoutClient({
  settings,
  comboProduct,
  individualProducts,
  gateway,
}: CheckoutClientProps) {
  const { lang, setLang, t } = useLanguage();
  const defaultMethod: PaymentMethod = settings.payment.prepaidEnabled
    ? "prepaid"
    : settings.payment.codEnabled
    ? "cod"
    : "partial";

  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>(defaultMethod);

  // Customer Details
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [addressHouse, setAddressHouse] = useState("");
  const [addressStreet, setAddressStreet] = useState("");
  const [addressLandmark, setAddressLandmark] = useState("");
  const [addressCity, setAddressCity] = useState("");
  const [addressState, setAddressState] = useState("");
  const [addressPincode, setAddressPincode] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Idempotency key ref prevents duplicate order creation on double clicks or retries
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  // Payment gateway modal + final confirmation state
  const [pendingPayment, setPendingPayment] =
    useState<PendingPaymentSession | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [paymentFeedback, setPaymentFeedback] = useState<{
    type: "error" | "pending";
    message: string;
  } | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  useEffect(() => {
    trackEvent("checkout_visit", { product: comboProduct.slug });
  }, [comboProduct.slug]);

  // Reset idempotency key when user intentionally changes quantity or payment method before order creation
  const updateQuantity = (next: number) => {
    const clamped = Math.max(1, Math.min(10, next));
    setQuantity(clamped);
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const updatePaymentMethod = (next: PaymentMethod) => {
    setPaymentMethod(next);
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const pricing = useMemo(
    () => calculateFromSettings(settings.pricing, quantity),
    [settings.pricing, quantity]
  );

  const codPricing = useMemo(
    () =>
      calculatePaymentMethodPricing(
        pricing.totalSellingPaisa,
        "cod",
        settings.payment
      ),
    [pricing.totalSellingPaisa, settings.payment]
  );

  const prepaidPricing = useMemo(
    () =>
      calculatePaymentMethodPricing(
        pricing.totalSellingPaisa,
        "prepaid",
        settings.payment
      ),
    [pricing.totalSellingPaisa, settings.payment]
  );

  const partialPricing = useMemo(
    () =>
      calculatePaymentMethodPricing(
        pricing.totalSellingPaisa,
        "partial",
        settings.payment
      ),
    [pricing.totalSellingPaisa, settings.payment]
  );

  const activePaymentPricing =
    paymentMethod === "prepaid"
      ? prepaidPricing
      : paymentMethod === "partial"
      ? partialPricing
      : codPricing;

  const payableTodayPaisa = activePaymentPricing.payableOnlineNowPaisa;
  const finalOrderTotalPaisa = activePaymentPricing.finalOrderTotalPaisa;
  const totalSavingsIncludingPaymentPaisa = Math.max(
    0,
    pricing.totalMrpPaisa - finalOrderTotalPaisa
  );

  function validateClientFields(): boolean {
    const errors: Record<string, string> = {};
    const cleanMobile = customerMobile
      .trim()
      .replace(/[\s\-+]/g, "")
      .replace(/^91(?=\d{10}$)/, "");

    if (customerName.trim().length < 2) {
      errors.customerName = "Please enter your full name.";
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      errors.customerMobile =
        "Enter a valid 10-digit Indian mobile number (starts with 6–9).";
    }
    if (
      customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      errors.customerEmail = "Enter a valid email address or leave blank.";
    }
    if (!addressHouse.trim()) {
      errors.addressHouse = "Enter your House / Flat / Building number.";
    }
    if (addressStreet.trim().length < 3) {
      errors.addressStreet = "Enter your Street / Area / Locality.";
    }
    if (addressCity.trim().length < 2) {
      errors.addressCity = "Enter your City.";
    }
    if (!addressState.trim()) {
      errors.addressState = "Select your State.";
    }
    if (!/^[1-9]\d{5}$/.test(addressPincode.trim())) {
      errors.addressPincode = "Enter a valid 6-digit Indian PIN code.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!validateClientFields()) {
      setFormError("Please fix the highlighted fields before placing your order.");
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    trackEvent("checkout_initiated", {
      payment_method: paymentMethod,
      quantity,
      total: finalOrderTotalPaisa / 100,
    });

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idempotencyKeyRef.current,
          productSlug: comboProduct.slug,
          quantity,
          paymentMethod,
          customerName,
          customerMobile,
          customerEmail,
          addressHouse,
          addressStreet,
          addressLandmark,
          addressCity,
          addressState,
          addressPincode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to place order. Please review your details.");
        if (data.fieldErrors) {
          const mapped: Record<string, string> = {};
          for (const [k, msgs] of Object.entries(
            data.fieldErrors as Record<string, string[]>
          )) {
            if (Array.isArray(msgs) && msgs[0]) mapped[k] = msgs[0];
          }
          setFieldErrors((prev) => ({ ...prev, ...mapped }));
        }
        return;
      }

      if (!data.requiresOnlinePayment) {
        trackEvent("order_completed", {
          order_id: data.order.orderNumber,
          payment_method: "cod",
          total: pricing.totalSelling,
        });
        setConfirmedOrder(data.order);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setPaymentFeedback(null);
        setPendingPayment({
          order: data.order,
          paymentOrder: data.paymentOrder,
        });
      }
    } catch {
      setFormError(
        "Network issue while submitting your order. You can safely retry—duplicate orders are prevented automatically."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSandboxOrGatewayVerification(
    outcome: "success" | "failed" | "pending"
  ) {
    if (!pendingPayment || verifyingPayment) return;
    setVerifyingPayment(true);
    setPaymentFeedback(null);

    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gatewayOrderId: pendingPayment.paymentOrder.gatewayOrderId,
          sandboxCheckoutToken:
            pendingPayment.paymentOrder.sandboxCheckoutToken,
          outcome,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        trackEvent("payment_failure", {
          order_id: pendingPayment.order.orderNumber,
        });
        setPaymentFeedback({
          type: "error",
          message: data.error || "Payment verification failed.",
        });
        return;
      }

      if (outcome === "success" && data.verified) {
        trackEvent("payment_success", {
          order_id: data.order.orderNumber,
          payment_method: data.order.paymentMethod,
          amount_paid: data.order.amountPaidPaisa / 100,
        });
        trackEvent("order_completed", {
          order_id: data.order.orderNumber,
          payment_method: data.order.paymentMethod,
          total: data.order.totalSellingPaisa / 100,
        });
        setPendingPayment(null);
        setConfirmedOrder(data.order);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (outcome === "pending") {
        setPendingPayment(null);
        setConfirmedOrder(data.order);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        trackEvent("payment_failure", {
          order_id: pendingPayment.order.orderNumber,
        });
        setPaymentFeedback({
          type: "error",
          message:
            "Payment failed or was cancelled. Your order has NOT been marked paid. You can retry payment or close and switch to Cash on Delivery.",
        });
      }
    } catch {
      setPaymentFeedback({
        type: "error",
        message: "Connection error while verifying payment with the server.",
      });
    } finally {
      setVerifyingPayment(false);
    }
  }

  // =========================================================================
  // ORDER CONFIRMATION VIEW
  // =========================================================================
  if (confirmedOrder) {
    const isPartial = confirmedOrder.paymentStatus === "Partially Paid";
    const isPaid = confirmedOrder.paymentStatus === "Paid";
    const isPending = confirmedOrder.paymentStatus === "Pending";

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="overflow-hidden rounded-[2rem] border-2 border-[#073F30]/20 bg-[#FFFFFF] shadow-luxury">
          {/* Header Banner */}
          <div className="bg-botanical-mesh px-6 py-8 text-center text-[#FFF8ED] sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F47718] text-[#FFFFFF] shadow-orange-glow">
              {isPending && confirmedOrder.paymentMethod !== "cod" ? (
                <Clock className="h-9 w-9" />
              ) : (
                <CheckCircle2 className="h-9 w-9" />
              )}
            </div>
            <p className="mt-4 text-xs font-extrabold tracking-[0.22em] text-[#F47718] uppercase">
              {confirmedOrder.paymentMethod === "cod"
                ? "COD Order Received"
                : isPaid
                ? "Payment Verified & Order Confirmed"
                : isPartial
                ? "Advance Payment Verified (Partially Paid)"
                : "Order Recorded — Payment Pending"}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-[#FFFFFF] sm:text-4xl">
              Thank You, {confirmedOrder.customerName}!
            </h1>
            <p className="mt-2 text-sm text-[#FFF8ED]/80">
              Save your unique Order ID below to track delivery and payment
              updates anytime.
            </p>
            <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-[#FFF8ED]/25 bg-[#042B20]/70 px-5 py-3">
              <span className="text-xs font-semibold tracking-wider text-[#FFF0DF] uppercase">
                Order ID
              </span>
              <span
                data-no-translate="true"
                className="font-mono text-lg font-extrabold tracking-wider text-[#FFFFFF]"
              >
                {confirmedOrder.orderNumber}
              </span>
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-10">
            {/* Status Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-4">
                <span className="text-[11px] font-bold tracking-wider text-[#535C57] uppercase">
                  Order Status
                </span>
                <p className="mt-1 text-base font-extrabold text-[#073F30]">
                  {confirmedOrder.orderStatus}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-4">
                <span className="text-[11px] font-bold tracking-wider text-[#535C57] uppercase">
                  Payment Status
                </span>
                <p
                  className={`mt-1 text-base font-extrabold ${
                    isPaid
                      ? "text-[#145B43]"
                      : isPartial || isPending
                      ? "text-[#F47718]"
                      : "text-[#991B1B]"
                  }`}
                >
                  {confirmedOrder.paymentStatus}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-4">
                <span className="text-[11px] font-bold tracking-wider text-[#535C57] uppercase">
                  Payment Method
                </span>
                <p className="mt-1 text-base font-extrabold text-[#073F30] uppercase">
                  {confirmedOrder.paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : confirmedOrder.paymentMethod === "partial"
                    ? "Partial Payment"
                    : "Prepaid Online"}
                </p>
              </div>
            </div>

            {/* Order & Pricing Breakdown */}
            <div className="rounded-2xl border border-[#E6DAC6] p-5">
              <h2 className="font-serif text-lg font-bold text-[#073F30]">
                Order &amp; Payment Breakdown
              </h2>
              <div className="mt-4 flex items-center gap-4 border-b border-[#F0E6D6] pb-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E6DAC6] bg-[#FFF8ED]">
                  <Image
                    src={confirmedOrder.productImage}
                    alt={confirmedOrder.productName}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#073F30]">
                    {confirmedOrder.productName}
                  </p>
                  <p className="text-xs text-[#535C57]">
                    Vigor Botanical Oil + Prana Herbal Blend + Ojas Daily Capsules &bull; Qty: {confirmedOrder.quantity}
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-[#535C57]">Total MRP</dt>
                  <dd className="text-[#535C57] line-through">
                    {formatINRPaisa(confirmedOrder.totalMrpPaisa)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#535C57]">
                    Discount ({confirmedOrder.discountPercent}% OFF)
                  </dt>
                  <dd className="font-semibold text-[#145B43]">
                    &minus;
                    {formatINRPaisa(confirmedOrder.totalSavingsPaisa, {
                      forceDecimals: true,
                    })}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#F0E6D6] pt-2.5 text-base font-bold text-[#073F30]">
                  <dt>Total Order Amount</dt>
                  <dd>
                    {formatINRPaisa(confirmedOrder.totalSellingPaisa, {
                      forceDecimals: true,
                    })}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#535C57]">Amount Paid Online</dt>
                  <dd className="font-bold text-[#145B43]">
                    {formatINRPaisa(confirmedOrder.amountPaidPaisa, {
                      forceDecimals: true,
                    })}
                  </dd>
                </div>
                <div className="flex justify-between rounded-xl bg-[#FFF0DF] px-3.5 py-2.5 font-extrabold text-[#073F30]">
                  <dt>Outstanding Remaining Balance</dt>
                  <dd className="text-[#F47718]">
                    {formatINRPaisa(confirmedOrder.remainingBalancePaisa, {
                      forceDecimals: true,
                    })}
                  </dd>
                </div>
              </dl>

              {confirmedOrder.remainingBalancePaisa > 0 && (
                <p className="mt-3 rounded-xl border border-[#E6DAC6] bg-[#FFF8ED] p-3 text-xs leading-relaxed text-[#535C57]">
                  <strong className="text-[#073F30]">
                    Balance Collection Details:{" "}
                  </strong>
                  {confirmedOrder.remainingCollectionMethod}
                </p>
              )}
            </div>

            {/* Delivery Address */}
            <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/60 p-5 text-sm">
              <h2 className="font-serif text-base font-bold text-[#073F30]">
                Delivery Details
              </h2>
              <p className="mt-2 font-semibold text-[#252A27]">
                {confirmedOrder.customerName} &bull; +91{" "}
                {confirmedOrder.customerMobile}
              </p>
              <p className="mt-1 text-[#535C57]">
                {confirmedOrder.addressHouse}, {confirmedOrder.addressStreet}
                {confirmedOrder.addressLandmark
                  ? `, Landmark: ${confirmedOrder.addressLandmark}`
                  : ""}
              </p>
              <p className="text-[#535C57]">
                {confirmedOrder.addressCity}, {confirmedOrder.addressState} –{" "}
                {confirmedOrder.addressPincode}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/track-order?order=${encodeURIComponent(
                  confirmedOrder.orderNumber
                )}&mobile=${encodeURIComponent(confirmedOrder.customerMobile)}`}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#073F30] px-6 py-4 text-sm font-extrabold tracking-wider text-[#FFF8ED] uppercase transition hover:bg-[#145B43]"
              >
                <PackageCheck className="h-4 w-4 text-[#F47718]" />
                Track Your Order
              </Link>
              <Link
                href="/"
                className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6DAC6] px-6 py-4 text-sm font-bold text-[#073F30] transition hover:bg-[#FFF8ED]"
              >
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CHECKOUT PAGE FORM
  // =========================================================================
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Quick Pan-India Language Strip on Checkout */}
      <div
        data-no-translate="true"
        className="mb-5 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] px-3 py-2"
      >
        <span className="shrink-0 pr-1 text-[11px] font-bold text-[#535C57]">
          भाषा / Language:
        </span>
        {SUPPORTED_LANGUAGES.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold transition ${
              lang === item.code
                ? "bg-[#073F30] text-[#FFF8ED]"
                : "bg-[#FFF8ED] text-[#073F30] hover:bg-[#FFF0DF]"
            }`}
          >
            {item.nativeName}
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#145B43] hover:text-[#F47718]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.checkout.backHome}
          </Link>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
            {t.checkout.title}
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DAC6] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#073F30]">
          <Lock className="h-3.5 w-3.5 text-[#F47718]" />
          {t.checkout.secureBadge}
        </div>
      </div>

      {/* DETAILED COMBO BREAKDOWN BANNER (PROPER COMBO DETAILS ON CHECKOUT) */}
      <section className="mb-7 overflow-hidden rounded-3xl border-2 border-[#073F30]/15 bg-[#FFFFFF] shadow-luxury">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#073F30] px-5 py-4 text-[#FFF8ED] sm:px-7">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
              {t.checkout.comboDetailsSubtitle}
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#FFFFFF] sm:text-2xl">
              {t.checkout.comboDetailsTitle}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-[#145B43] px-3 py-1 text-[#FFF8ED]">
              {t.checkout.packDurationTag}
            </span>
            <span className="rounded-full bg-[#145B43] px-3 py-1 text-[#FFF8ED]">
              {t.checkout.discreetPackingTag}
            </span>
            <span className="rounded-full bg-[#F47718] px-3 py-1 text-[#FFFFFF]">
              {t.checkout.panIndiaTag}
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E6D6] pb-4">
            <div className="flex items-center gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]">
                <Image
                  src={comboProduct.imageUrl}
                  alt={comboProduct.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-[#073F30] sm:text-lg">
                  {comboProduct.name}
                </h3>
                <p className="text-xs text-[#535C57]">
                  {comboProduct.shortDescription}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right tabular-nums">
              <div className="flex items-baseline gap-2 sm:justify-end">
                <span className="font-sans text-2xl font-extrabold tracking-tight text-[#073F30]">
                  {formatINRPaisa(pricing.unitSellingPaisa)}
                </span>
                <span className="text-sm font-semibold text-[#535C57] line-through">
                  {formatINRPaisa(pricing.unitMrpPaisa)}
                </span>
                <span className="rounded-md bg-[#FFF0DF] px-2 py-0.5 text-xs font-extrabold text-[#F47718]">
                  {formatPercent(pricing.discountPercent)} OFF
                </span>
              </div>
              <p className="text-[11px] font-semibold text-[#145B43]">
                Pay {formatINRPaisa(prepaidPricing.finalOrderTotalPaisa)} Full Prepaid or Book at{" "}
                {formatINRPaisa(partialPricing.payableOnlineNowPaisa)} + COD
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs font-extrabold tracking-wider text-[#073F30] uppercase">
            {t.checkout.whatsInside} ({individualProducts.length || 3} Sealed Units):
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {individualProducts.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/70 p-3.5"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E6DAC6] bg-[#FFFFFF]">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded bg-[#073F30] px-1.5 py-0.5 text-[9px] font-bold text-[#FFF8ED] uppercase">
                    Unit 0{idx + 1}
                  </span>
                  <p className="mt-1 font-serif text-sm font-bold text-[#073F30]">
                    {item.name}
                  </p>
                  <p className="text-[11px] font-semibold text-[#F47718]">
                    {item.subtitle}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#535C57]">
                    {item.shortDescription || item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <form
        onSubmit={handlePlaceOrder}
        noValidate
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
      >
        {/* LEFT COLUMN: CUSTOMER DETAILS + PAYMENT METHODS */}
        <div className="space-y-6 lg:col-span-7">
          {/* SECTION B: CUSTOMER DETAILS */}
          <section className="rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3 border-b border-[#F0E6D6] pb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#073F30] text-xs font-extrabold text-[#FFF8ED]">
                1
              </span>
              <div>
                <h2 className="font-serif text-xl font-bold text-[#073F30]">
                  {t.checkout.step1Title}
                </h2>
                <p className="text-xs text-[#535C57]">
                  {t.checkout.step1Subtitle}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="customerName"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.fullName}
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  required
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setFieldErrors((p) => ({ ...p, customerName: "" }));
                  }}
                  placeholder={t.checkout.fullNamePh}
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] ${
                    fieldErrors.customerName
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                />
                {fieldErrors.customerName && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customerMobile"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.mobile}
                </label>
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-xl border border-r-0 border-[#D6C9B4] bg-[#FFF8ED] px-3 text-sm font-bold text-[#073F30]">
                    +91
                  </span>
                  <input
                    id="customerMobile"
                    name="customerMobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    required
                    value={customerMobile}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setCustomerMobile(digits);
                      setFieldErrors((p) => ({ ...p, customerMobile: "" }));
                    }}
                    placeholder="10-digit mobile number"
                    className={`w-full rounded-r-xl border bg-[#FFF8ED]/40 px-3.5 py-3 text-sm text-[#252A27] tabular-nums ${
                      fieldErrors.customerMobile
                        ? "border-[#991B1B]"
                        : "border-[#D6C9B4]"
                    }`}
                  />
                </div>
                {fieldErrors.customerMobile && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.customerMobile}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customerEmail"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  Email Address{" "}
                  <span className="font-normal text-[#535C57]">(Optional)</span>
                </label>
                <input
                  id="customerEmail"
                  name="customerEmail"
                  type="email"
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    setFieldErrors((p) => ({ ...p, customerEmail: "" }));
                  }}
                  placeholder="name@example.com"
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] ${
                    fieldErrors.customerEmail
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                />
                {fieldErrors.customerEmail && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.customerEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addressHouse"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.house}
                </label>
                <input
                  id="addressHouse"
                  name="addressHouse"
                  type="text"
                  autoComplete="address-line1"
                  required
                  value={addressHouse}
                  onChange={(e) => {
                    setAddressHouse(e.target.value);
                    setFieldErrors((p) => ({ ...p, addressHouse: "" }));
                  }}
                  placeholder="e.g. Flat 402, Green Park Residency"
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] ${
                    fieldErrors.addressHouse
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                />
                {fieldErrors.addressHouse && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.addressHouse}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addressStreet"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.street}
                </label>
                <input
                  id="addressStreet"
                  name="addressStreet"
                  type="text"
                  autoComplete="address-line2"
                  required
                  value={addressStreet}
                  onChange={(e) => {
                    setAddressStreet(e.target.value);
                    setFieldErrors((p) => ({ ...p, addressStreet: "" }));
                  }}
                  placeholder="e.g. Sector 18, MG Road"
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] ${
                    fieldErrors.addressStreet
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                />
                {fieldErrors.addressStreet && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.addressStreet}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addressLandmark"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  Landmark{" "}
                  <span className="font-normal text-[#535C57]">(Optional)</span>
                </label>
                <input
                  id="addressLandmark"
                  name="addressLandmark"
                  type="text"
                  value={addressLandmark}
                  onChange={(e) => setAddressLandmark(e.target.value)}
                  placeholder="Near metro station, market, or school"
                  className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27]"
                />
              </div>

              <div>
                <label
                  htmlFor="addressCity"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.city}
                </label>
                <input
                  id="addressCity"
                  name="addressCity"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={addressCity}
                  onChange={(e) => {
                    setAddressCity(e.target.value);
                    setFieldErrors((p) => ({ ...p, addressCity: "" }));
                  }}
                  placeholder="Enter your city"
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] ${
                    fieldErrors.addressCity
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                />
                {fieldErrors.addressCity && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.addressCity}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addressState"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.state}
                </label>
                <select
                  id="addressState"
                  name="addressState"
                  required
                  value={addressState}
                  onChange={(e) => {
                    setAddressState(e.target.value);
                    setFieldErrors((p) => ({ ...p, addressState: "" }));
                  }}
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] ${
                    fieldErrors.addressState
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {fieldErrors.addressState && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.addressState}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addressPincode"
                  className="mb-1.5 block text-xs font-bold text-[#073F30]"
                >
                  {t.checkout.pincode}
                </label>
                <input
                  id="addressPincode"
                  name="addressPincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  required
                  value={addressPincode}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setAddressPincode(digits);
                    setFieldErrors((p) => ({ ...p, addressPincode: "" }));
                  }}
                  placeholder="e.g. 110001"
                  className={`w-full rounded-xl border bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] tabular-nums sm:max-w-xs ${
                    fieldErrors.addressPincode
                      ? "border-[#991B1B]"
                      : "border-[#D6C9B4]"
                  }`}
                />
                {fieldErrors.addressPincode && (
                  <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                    {fieldErrors.addressPincode}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* SECTION C: PAYMENT METHODS */}
          <section className="rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3 border-b border-[#F0E6D6] pb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#073F30] text-xs font-extrabold text-[#FFF8ED]">
                2
              </span>
              <div>
                <h2 className="font-serif text-xl font-bold text-[#073F30]">
                  {t.checkout.step2Title}
                </h2>
                <p className="text-xs text-[#535C57]">
                  {t.checkout.step2Subtitle}
                </p>
              </div>
            </div>

            {gateway.isSandbox && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#F47718]/40 bg-[#FFF0DF] p-3.5 text-xs text-[#073F30]">
                <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#F47718]" />
                <div>
                  <strong className="font-bold">
                    Payment Gateway Sandbox / Test Mode Active:
                  </strong>{" "}
                  {gateway.statusMessage}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-3.5">
              {/* OPTION 1: PREPAID ONLINE PAYMENT (EXTRA 18% OFF) */}
              {settings.payment.prepaidEnabled && (
                <label
                  className={`block cursor-pointer rounded-2xl border-2 p-5 transition ${
                    paymentMethod === "prepaid"
                      ? "border-[#073F30] bg-[#E8F3EE]/55 shadow-sm"
                      : "border-[#E6DAC6] bg-[#FFFFFF] hover:border-[#073F30]/35"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="prepaid"
                      checked={paymentMethod === "prepaid"}
                      onChange={() => updatePaymentMethod("prepaid")}
                      className="mt-1 h-4 w-4 accent-[#F47718]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex flex-wrap items-center gap-2 font-serif text-base font-bold text-[#073F30]">
                          <CreditCard className="h-4 w-4 text-[#F47718]" />
                          Prepaid Online Payment
                          {prepaidPricing.extraDiscountPercent > 0 && (
                            <span className="rounded-full bg-[#F47718] px-2.5 py-0.5 font-sans text-[10px] font-extrabold text-[#FFFFFF] uppercase">
                              Extra {formatPercent(prepaidPricing.extraDiscountPercent)} OFF
                            </span>
                          )}
                        </span>
                        <span className="inline-flex items-baseline gap-2 rounded-full bg-[#073F30] px-3.5 py-1 text-xs font-extrabold text-[#FFF8ED] tabular-nums">
                          {prepaidPricing.extraDiscountPaisa > 0 && (
                            <span className="text-[11px] font-normal text-[#FFF8ED]/70 line-through">
                              {formatINRPaisa(pricing.totalSellingPaisa)}
                            </span>
                          )}
                          <span>
                            Pay {formatINRPaisa(prepaidPricing.finalOrderTotalPaisa)}
                          </span>
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#535C57]">
                        Save an extra{" "}
                        <strong className="text-[#145B43]">
                          {formatINRPaisa(prepaidPricing.extraDiscountPaisa)} (
                          {formatPercent(prepaidPricing.extraDiscountPercent)} OFF)
                        </strong>{" "}
                        when you pay full online via UPI, Cards, or Net Banking.
                        Order status updates to{" "}
                        <strong className="text-[#073F30]">Paid</strong> after
                        server-side signature verification.
                      </p>
                    </div>
                  </div>
                </label>
              )}

              {/* OPTION 2: PARTIAL PAYMENT (₹100 BOOKING + EXTRA 10% OFF + REMAINING COD) */}
              {settings.payment.partialEnabled && (
                <label
                  className={`block cursor-pointer rounded-2xl border-2 p-5 transition ${
                    paymentMethod === "partial"
                      ? "border-[#F47718] bg-[#FFF8ED] shadow-sm"
                      : "border-[#E6DAC6] bg-[#FFFFFF] hover:border-[#F47718]/50"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="partial"
                      checked={paymentMethod === "partial"}
                      onChange={() => updatePaymentMethod("partial")}
                      className="mt-1 h-4 w-4 accent-[#F47718]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex flex-wrap items-center gap-2 font-serif text-base font-bold text-[#073F30]">
                          <Wallet className="h-4 w-4 text-[#F47718]" />
                          Partial Payment (Booking Online + Remaining COD)
                          {partialPricing.extraDiscountPercent > 0 && (
                            <span className="rounded-full bg-[#073F30] px-2.5 py-0.5 font-sans text-[10px] font-extrabold text-[#FFF8ED] uppercase">
                              Extra {formatPercent(partialPricing.extraDiscountPercent)} OFF
                            </span>
                          )}
                        </span>
                        <span className="rounded-full bg-[#F47718] px-3 py-1 text-xs font-extrabold text-[#FFFFFF] tabular-nums">
                          Pay {formatINRPaisa(partialPricing.payableOnlineNowPaisa)} Booking Now
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-[#E6DAC6] bg-[#FFFFFF] p-3 text-center text-xs tabular-nums">
                        <div>
                          <span className="block text-[10px] font-semibold text-[#535C57] uppercase">
                            Discounted Total
                          </span>
                          <span className="font-bold text-[#073F30]">
                            {formatINRPaisa(partialPricing.finalOrderTotalPaisa)}
                          </span>
                        </div>
                        <div className="border-x border-[#E6DAC6]">
                          <span className="block text-[10px] font-semibold text-[#535C57] uppercase">
                            Online Booking
                          </span>
                          <span className="font-extrabold text-[#F47718]">
                            {formatINRPaisa(partialPricing.payableOnlineNowPaisa)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-semibold text-[#535C57] uppercase">
                            Remaining COD
                          </span>
                          <span className="font-bold text-[#073F30]">
                            {formatINRPaisa(partialPricing.remainingBalancePaisa)}
                          </span>
                        </div>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-[#535C57]">
                        Save an extra{" "}
                        <strong className="text-[#145B43]">
                          {formatINRPaisa(partialPricing.extraDiscountPaisa)} (
                          {formatPercent(partialPricing.extraDiscountPercent)} OFF)
                        </strong>
                        . Pay{" "}
                        <strong className="text-[#F47718]">
                          {formatINRPaisa(partialPricing.payableOnlineNowPaisa)}
                        </strong>{" "}
                        online booking amount today (status:{" "}
                        <strong className="text-[#073F30]">Partially Paid</strong>)
                        and pay the remaining{" "}
                        <strong className="text-[#073F30]">
                          {formatINRPaisa(partialPricing.remainingBalancePaisa)}
                        </strong>{" "}
                        via Cash on Delivery.
                      </p>
                    </div>
                  </div>
                </label>
              )}

              {/* OPTION 3: CASH ON DELIVERY (FULL ₹1,850, NO ADDITIONAL DISCOUNT) */}
              {settings.payment.codEnabled && (
                <label
                  className={`block cursor-pointer rounded-2xl border-2 p-5 transition ${
                    paymentMethod === "cod"
                      ? "border-[#073F30] bg-[#FFF8ED] shadow-sm"
                      : "border-[#E6DAC6] bg-[#FFFFFF] hover:border-[#073F30]/35"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => updatePaymentMethod("cod")}
                      className="mt-1 h-4 w-4 accent-[#F47718]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-serif text-base font-bold text-[#073F30]">
                          <Truck className="h-4 w-4 text-[#F47718]" />
                          Cash on Delivery (COD)
                        </span>
                        <span className="rounded-full bg-[#FFF0DF] px-3 py-1 text-xs font-extrabold text-[#073F30] tabular-nums">
                          Pay {formatINRPaisa(codPricing.finalOrderTotalPaisa)} at Delivery
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#535C57]">
                        {settings.payment.codNote} Order is created with{" "}
                        <strong className="text-[#073F30]">
                          Pending Confirmation
                        </strong>{" "}
                        status and Payment Status{" "}
                        <strong className="text-[#073F30]">Pending</strong>.
                      </p>
                    </div>
                  </div>
                </label>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: STICKY ORDER SUMMARY + PLACE ORDER BUTTON */}
        <aside className="lg:sticky lg:top-28 lg:col-span-5">
          <div className="rounded-3xl border-2 border-[#073F30]/15 bg-[#FFFFFF] p-6 shadow-luxury sm:p-7">
            <h2 className="font-serif text-xl font-bold text-[#073F30]">
              {t.checkout.orderSummary}
            </h2>

            {/* Product Row */}
            <div className="mt-5 flex items-center gap-4 border-b border-[#F0E6D6] pb-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]">
                <Image
                  src={comboProduct.imageUrl}
                  alt={comboProduct.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <p className="font-serif text-base font-bold leading-snug text-[#073F30]">
                  Stamina Boost Monthly Combo
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#535C57]">
                  Vigor Botanical Oil + Prana Herbal Blend + Ojas Daily Capsules
                </p>

                {/* Quantity Selector */}
                <div className="mt-3 flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-[#535C57]">
                    Qty:
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(quantity - 1)}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center text-[#073F30] transition hover:text-[#F47718]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-extrabold text-[#073F30] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(quantity + 1)}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center text-[#073F30] transition hover:text-[#F47718]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Breakdown */}
            <dl className="mt-5 space-y-3 text-sm tabular-nums">
              <div className="flex items-center justify-between">
                <dt className="text-[#535C57]">
                  MRP ({quantity} &times; {formatINRPaisa(pricing.unitMrpPaisa)})
                </dt>
                <dd className="font-semibold text-[#535C57] line-through">
                  {formatINRPaisa(pricing.totalMrpPaisa)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-1.5 text-[#535C57]">
                  <BadgePercent className="h-4 w-4 text-[#F47718]" />
                  Combo Discount ({formatPercent(pricing.discountPercent)} OFF)
                </dt>
                <dd className="font-bold text-[#145B43]">
                  &minus;{formatINRPaisa(pricing.totalSavingsPaisa)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#535C57]">Base Offer Price</dt>
                <dd className="font-bold text-[#073F30]">
                  {formatINRPaisa(pricing.totalSellingPaisa)}
                </dd>
              </div>

              {activePaymentPricing.extraDiscountPaisa > 0 && (
                <div className="flex items-center justify-between rounded-xl bg-[#FFF0DF] px-3 py-2 text-xs font-bold text-[#073F30]">
                  <dt>
                    {paymentMethod === "prepaid"
                      ? `Extra ${formatPercent(activePaymentPricing.extraDiscountPercent)} OFF (Full Prepaid)`
                      : `Extra ${formatPercent(activePaymentPricing.extraDiscountPercent)} OFF (Partial Booking)`}
                  </dt>
                  <dd className="text-[#F47718]">
                    &minus;{formatINRPaisa(activePaymentPricing.extraDiscountPaisa)}
                  </dd>
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl bg-[#E8F3EE] px-3.5 py-2 text-xs font-bold text-[#073F30]">
                <dt>Total Savings</dt>
                <dd className="text-[#145B43]">
                  {formatINRPaisa(totalSavingsIncludingPaymentPaisa)}
                </dd>
              </div>

              <div className="border-t border-[#E6DAC6] pt-3.5">
                <div className="flex items-baseline justify-between">
                  <dt className="font-serif text-base font-bold text-[#073F30]">
                    Final Order Amount
                  </dt>
                  <dd className="font-sans text-2xl font-extrabold tracking-tight text-[#073F30]">
                    {formatINRPaisa(finalOrderTotalPaisa)}
                  </dd>
                </div>

                {paymentMethod === "partial" && (
                  <div className="mt-3 space-y-1.5 rounded-xl border border-[#F47718]/35 bg-[#FFF0DF] p-3 text-xs">
                    <div className="flex justify-between font-extrabold text-[#073F30]">
                      <span>Pay Now (Online Booking)</span>
                      <span className="text-[#F47718]">
                        {formatINRPaisa(partialPricing.payableOnlineNowPaisa)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#535C57]">
                      <span>Remaining Balance (Cash on Delivery)</span>
                      <span className="font-bold text-[#073F30]">
                        {formatINRPaisa(partialPricing.remainingBalancePaisa)}
                      </span>
                    </div>
                  </div>
                )}

                {paymentMethod === "prepaid" && (
                  <div className="mt-3 flex justify-between rounded-xl bg-[#E8F3EE] p-3 text-xs font-bold text-[#073F30]">
                    <span>Payable Online Today (18% Extra OFF Applied)</span>
                    <span className="text-[#145B43]">
                      {formatINRPaisa(prepaidPricing.finalOrderTotalPaisa)}
                    </span>
                  </div>
                )}

                {paymentMethod === "cod" && (
                  <div className="mt-3 flex justify-between rounded-xl bg-[#FFF8ED] p-3 text-xs font-bold text-[#073F30]">
                    <span>Payable at Delivery (Standard COD)</span>
                    <span>{formatINRPaisa(codPricing.finalOrderTotalPaisa)}</span>
                  </div>
                )}
              </div>
            </dl>

            {formError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#991B1B]/25 bg-[#FEE2E2] p-3.5 text-xs font-semibold text-[#991B1B]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* PLACE ORDER CTA */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F47718] px-6 py-4 text-sm font-extrabold tracking-wider text-[#FFFFFF] uppercase shadow-orange-glow transition hover:bg-[#DC640C] disabled:opacity-60"
            >
              {submitting ? (
                t.checkout.processing
              ) : (
                <>
                  {t.checkout.placeMyOrder}
                  {payableTodayPaisa > 0 && (
                    <span className="tabular-nums">
                      &bull; {formatINRPaisa(payableTodayPaisa)}
                    </span>
                  )}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#535C57]">
              <ShieldCheck className="h-4 w-4 text-[#145B43]" />
              <span>
                By placing your order, you agree to our{" "}
                <Link
                  href="/terms-and-conditions"
                  className="font-semibold text-[#073F30] underline"
                >
                  Terms
                </Link>{" "}
                &amp;{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[#073F30] underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </div>
          </div>
        </aside>
      </form>

      {/* =================================================================== */}
      {/* SECURE PAYMENT GATEWAY MODAL (PREPAID & PARTIAL ADVANCE)            */}
      {/* =================================================================== */}
      {pendingPayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Complete online payment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#073F30]/65 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] shadow-2xl">
            <div className="bg-[#073F30] px-6 py-5 text-[#FFF8ED]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#F47718] uppercase">
                  <Lock className="h-3.5 w-3.5" />
                  {pendingPayment.paymentOrder.isSandbox
                    ? "Sandbox / Test Payment Gateway"
                    : `${pendingPayment.paymentOrder.gateway.toUpperCase()} Secure Checkout`}
                </span>
                <button
                  type="button"
                  onClick={() => setPendingPayment(null)}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-[#FFF8ED]/75 hover:text-[#FFFFFF]"
                >
                  Close
                </button>
              </div>
              <h3 className="mt-2 font-serif text-2xl font-bold text-[#FFFFFF]">
                {pendingPayment.order.paymentMethod === "partial"
                  ? "Pay Partial Advance Online"
                  : "Pay Full Order Amount"}
              </h3>
              <p className="mt-1 text-xs text-[#FFF8ED]/75">
                Order ID: {pendingPayment.order.orderNumber} &bull; Gateway Ref:{" "}
                {pendingPayment.paymentOrder.gatewayOrderId}
              </p>
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-4 tabular-nums">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#535C57]">Total Order Value</span>
                  <span className="font-semibold text-[#073F30]">
                    {formatINRPaisa(pendingPayment.order.totalSellingPaisa, {
                      forceDecimals: true,
                    })}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-[#E6DAC6] pt-2 text-base font-extrabold text-[#073F30]">
                  <span>Amount Payable Now</span>
                  <span className="text-[#F47718]">
                    {formatINRPaisa(pendingPayment.paymentOrder.amountPaisa, {
                      forceDecimals: true,
                    })}
                  </span>
                </div>
                {pendingPayment.order.paymentMethod === "partial" && (
                  <p className="mt-2 text-xs text-[#535C57]">
                    Remaining balance after this verified advance:{" "}
                    <strong className="text-[#073F30]">
                      {formatINRPaisa(
                        pendingPayment.order.totalSellingPaisa -
                          pendingPayment.paymentOrder.amountPaisa,
                        { forceDecimals: true }
                      )}
                    </strong>{" "}
                    (Order will be marked <strong>Partially Paid</strong>).
                  </p>
                )}
              </div>

              {pendingPayment.paymentOrder.isSandbox && (
                <div className="rounded-xl border border-[#F47718]/40 bg-[#FFF0DF] p-3.5 text-xs leading-relaxed text-[#073F30]">
                  <strong>Sandbox Test Mode (Non-Production Only):</strong> No
                  real money is charged. Selecting an outcome below executes
                  genuine server-side HMAC signature verification and updates
                  the database transaction record.
                </div>
              )}

              {paymentFeedback && (
                <div className="flex items-start gap-2 rounded-xl bg-[#FEE2E2] p-3.5 text-xs font-semibold text-[#991B1B]">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{paymentFeedback.message}</span>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={verifyingPayment}
                  onClick={() => handleSandboxOrGatewayVerification("success")}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F47718] px-5 py-3.5 text-sm font-extrabold text-[#FFFFFF] shadow-orange-glow transition hover:bg-[#DC640C] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {verifyingPayment
                    ? "Verifying Server Signature..."
                    : pendingPayment.paymentOrder.isSandbox
                    ? `Verify Sandbox Payment (${formatINRPaisa(
                        pendingPayment.paymentOrder.amountPaisa,
                        { forceDecimals: true }
                      )})`
                    : "Complete Verified Payment"}
                </button>

                {pendingPayment.paymentOrder.isSandbox && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={verifyingPayment}
                      onClick={() =>
                        handleSandboxOrGatewayVerification("pending")
                      }
                      className="rounded-xl border border-[#E6DAC6] bg-[#FFF8ED] px-3 py-2.5 text-xs font-bold text-[#073F30] transition hover:border-[#073F30]"
                    >
                      Test Pending State
                    </button>
                    <button
                      type="button"
                      disabled={verifyingPayment}
                      onClick={() =>
                        handleSandboxOrGatewayVerification("failed")
                      }
                      className="rounded-xl border border-[#991B1B]/30 bg-[#FEE2E2]/70 px-3 py-2.5 text-xs font-bold text-[#991B1B] transition hover:bg-[#FEE2E2]"
                    >
                      Test Failed Payment
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
