"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Package,
  Search,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { formatINRPaisa } from "@/lib/pricing";
import { useLanguage } from "./LanguageProvider";

const TIMELINE_STEPS = [
  "Pending Confirmation",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
] as const;

interface TrackedResponse {
  order: {
    orderNumber: string;
    productName: string;
    productImage: string;
    quantity: number;
    totalMrpPaisa: number;
    discountPercent: number;
    totalSellingPaisa: number;
    totalSavingsPaisa: number;
    paymentMethod: string;
    amountPaidPaisa: number;
    remainingBalancePaisa: number;
    remainingCollectionMethod: string;
    paymentStatus: string;
    orderStatus: string;
    customerName: string;
    addressCity: string;
    addressState: string;
    addressPincode: string;
    courierName: string;
    trackingNumber: string;
    trackingUrl: string;
    estimatedDelivery: string;
    refundStatus: string;
    refundAmountPaisa: number;
    createdAt: string;
  };
  history: Array<{
    status: string;
    note: string;
    createdAt: string;
  }>;
  transactions: Array<{
    gateway: string;
    gatewayPaymentId: string;
    paymentType: string;
    amountPaisa: number;
    status: string;
    createdAt: string;
  }>;
}

export function TrackOrderClient() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get("order") || ""
  );
  const [mobile, setMobile] = useState(searchParams.get("mobile") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<TrackedResponse | null>(null);

  const performLookup = useCallback(async (ord: string, mob: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: ord, mobile: mob }),
      });
      const json = await res.json();
      if (!res.ok) {
        setData(null);
        setError(json.error || "Unable to find your order.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while looking up your order.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const qOrder = searchParams.get("order");
    const qMobile = searchParams.get("mobile");
    if (qOrder && qMobile) {
      performLookup(qOrder, qMobile);
    }
  }, [searchParams, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, mobile);
  };

  const activeStepIndex = data
    ? TIMELINE_STEPS.indexOf(
        data.order.orderStatus as (typeof TIMELINE_STEPS)[number]
      )
    : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="text-center">
        <span className="inline-block rounded-full bg-[#FFF0DF] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#F47718] uppercase">
          {t.track.badge}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#073F30] sm:text-4xl">
          {t.track.heading}
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#535C57] sm:text-base">
          {t.track.subheading}
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-luxury sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor="track-order-id"
              className="mb-1.5 block text-xs font-bold text-[#073F30]"
            >
              Order ID *
            </label>
            <input
              id="track-order-id"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="e.g. SB-20261205-A1B2C3"
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-4 py-3 font-mono text-sm text-[#252A27]"
            />
          </div>
          <div className="sm:col-span-4">
            <label
              htmlFor="track-mobile"
              className="mb-1.5 block text-xs font-bold text-[#073F30]"
            >
              Registered Mobile Number *
            </label>
            <input
              id="track-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={mobile}
              onChange={(e) =>
                setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="10-digit mobile"
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27] tabular-nums"
            />
          </div>
          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F47718] px-5 py-3 text-sm font-extrabold text-[#FFFFFF] shadow-orange-glow transition hover:bg-[#DC640C] disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
              {loading ? "Checking..." : "Track Order"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#FEE2E2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Order Tracking Result */}
      {data && (
        <div className="mt-8 space-y-6">
          <div className="overflow-hidden rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] shadow-luxury">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#073F30] px-6 py-5 text-[#FFF8ED]">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-[#F47718] uppercase">
                  Order ID
                </p>
                <p
                  data-no-translate="true"
                  className="font-mono text-xl font-extrabold text-[#FFFFFF]"
                >
                  {data.order.orderNumber}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-semibold text-[#FFF8ED]/70">
                  Order Date
                </p>
                <p className="text-sm font-bold text-[#FFF8ED]">
                  {new Date(data.order.createdAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {/* Status Stepper or Cancelled/Refunded Notice */}
              {data.order.orderStatus === "Cancelled" ||
              data.order.orderStatus === "Refunded" ? (
                <div className="rounded-2xl border border-[#991B1B]/25 bg-[#FEE2E2] p-4 text-sm font-bold text-[#991B1B]">
                  Current Order Status: {data.order.orderStatus}
                  {data.order.refundStatus &&
                    data.order.refundStatus !== "None" && (
                      <span className="ml-2 font-normal">
                        (Refund: {data.order.refundStatus}
                        {data.order.refundAmountPaisa > 0
                          ? ` — ${formatINRPaisa(data.order.refundAmountPaisa, {
                              forceDecimals: true,
                            })}`
                          : ""}
                        )
                      </span>
                    )}
                </div>
              ) : (
                <div className="overflow-x-auto pb-2">
                  <div className="grid min-w-[600px] grid-cols-7 gap-2">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const completed = idx <= activeStepIndex;
                      const current = idx === activeStepIndex;
                      return (
                        <div key={step} className="text-center">
                          <div
                            className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                              current
                                ? "bg-[#F47718] text-[#FFFFFF] ring-4 ring-[#FFF0DF]"
                                : completed
                                ? "bg-[#073F30] text-[#FFF8ED]"
                                : "bg-[#FFF8ED] text-[#535C57] ring-1 ring-[#E6DAC6]"
                            }`}
                          >
                            {completed ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              idx + 1
                            )}
                          </div>
                          <p
                            className={`mt-2 text-[11px] leading-tight ${
                              current
                                ? "font-extrabold text-[#F47718]"
                                : completed
                                ? "font-semibold text-[#073F30]"
                                : "text-[#535C57]"
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Product & Payment Summary Grid */}
              <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/70 p-5">
                  <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#073F30]">
                    <Package className="h-4 w-4 text-[#F47718]" />
                    Product &amp; Shipping
                  </h2>
                  <div className="mt-4 flex items-center gap-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E6DAC6] bg-[#FFFFFF]">
                      <Image
                        src={data.order.productImage}
                        alt={data.order.productName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#073F30]">
                        {data.order.productName}
                      </p>
                      <p className="text-xs text-[#535C57]">
                        Qty: {data.order.quantity} &bull; Destination:{" "}
                        {data.order.addressCity}, {data.order.addressState} (
                        {data.order.addressPincode})
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-[#E6DAC6] pt-3.5 text-xs">
                    <div className="flex items-center gap-2 text-[#073F30]">
                      <Truck className="h-4 w-4 text-[#F47718]" />
                      <span className="font-bold">Courier:</span>
                      <span>
                        {data.order.courierName || "Assigned upon dispatch"}
                      </span>
                    </div>
                    {data.order.trackingNumber && (
                      <p className="text-[#535C57]">
                        <strong className="text-[#073F30]">
                          Tracking Number:
                        </strong>{" "}
                        <span className="font-mono">
                          {data.order.trackingNumber}
                        </span>
                      </p>
                    )}
                    {data.order.estimatedDelivery && (
                      <p className="text-[#535C57]">
                        <strong className="text-[#073F30]">
                          Estimated Delivery:
                        </strong>{" "}
                        {data.order.estimatedDelivery}
                      </p>
                    )}
                    {data.order.trackingUrl && (
                      <a
                        href={data.order.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-bold text-[#F47718] underline"
                      >
                        Open Courier Tracking
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/70 p-5 tabular-nums">
                  <h2 className="font-serif text-base font-bold text-[#073F30]">
                    Payment &amp; Balance Summary
                  </h2>
                  <dl className="mt-3 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#535C57]">Payment Method</dt>
                      <dd className="font-bold text-[#073F30] uppercase">
                        {data.order.paymentMethod}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#535C57]">Payment Status</dt>
                      <dd className="font-extrabold text-[#F47718]">
                        {data.order.paymentStatus}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#535C57]">Total Order Amount</dt>
                      <dd className="font-bold text-[#073F30]">
                        {formatINRPaisa(data.order.totalSellingPaisa, {
                          forceDecimals: true,
                        })}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#535C57]">Amount Paid</dt>
                      <dd className="font-bold text-[#145B43]">
                        {formatINRPaisa(data.order.amountPaidPaisa, {
                          forceDecimals: true,
                        })}
                      </dd>
                    </div>
                    <div className="flex justify-between rounded-xl bg-[#FFF0DF] px-3 py-2 text-sm font-extrabold text-[#073F30]">
                      <dt>Remaining Balance</dt>
                      <dd className="text-[#F47718]">
                        {formatINRPaisa(data.order.remainingBalancePaisa, {
                          forceDecimals: true,
                        })}
                      </dd>
                    </div>
                  </dl>
                  {data.order.remainingBalancePaisa > 0 &&
                    data.order.remainingCollectionMethod && (
                      <p className="mt-2.5 text-[11px] leading-relaxed text-[#535C57]">
                        {data.order.remainingCollectionMethod}
                      </p>
                    )}
                </div>
              </div>

              {/* Order Activity Timeline */}
              {data.history.length > 0 && (
                <div className="mt-6 border-t border-[#F0E6D6] pt-6">
                  <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#073F30]">
                    <Clock className="h-4 w-4 text-[#F47718]" />
                    Order Status History
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {data.history.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-xs sm:text-sm"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F47718]" />
                        <div>
                          <p className="font-bold text-[#073F30]">
                            {item.status}
                          </p>
                          <p className="text-[#535C57]">{item.note}</p>
                          <p className="text-[11px] text-[#535C57]/80">
                            {new Date(item.createdAt).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="text-center text-xs text-[#535C57]">
            Need help with this order?{" "}
            <Link
              href="/contact"
              className="font-bold text-[#073F30] underline decoration-[#F47718]"
            >
              Contact Customer Support
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
