"use client";

import {
  BadgePercent,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  Save,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { GatewayPublicConfig } from "@/lib/payment-gateway";
import {
  calculateFromSettings,
  calculatePartialPayment,
  calculatePaymentMethodPricing,
  computeDiscountPercent,
  formatINRPaisa,
  formatPercent,
} from "@/lib/pricing";
import type {
  AdminUser,
  AuditLogRecord,
  DashboardStats,
  OrderRecord,
  PaymentTransaction,
  SiteSettingsBundle,
} from "@/lib/types";
import { BrandLogo } from "../BrandLogo";
import { ContentAndPoliciesManager } from "./ContentAndPoliciesManager";
import { OrdersManager } from "./OrdersManager";
import { ProductsManager } from "./ProductsManager";

interface AdminDashboardClientProps {
  admin: AdminUser;
  initialSettings: SiteSettingsBundle;
  initialStats: DashboardStats;
  initialGateway: GatewayPublicConfig;
}

type AdminTab =
  | "dashboard"
  | "orders"
  | "products"
  | "pricing"
  | "payments"
  | "content";

export function AdminDashboardClient({
  admin,
  initialSettings,
  initialStats,
  initialGateway,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [gateway, setGateway] = useState<GatewayPublicConfig>(initialGateway);

  const [settings, setSettings] = useState<SiteSettingsBundle>(initialSettings);
  const [pricingDraft, setPricingDraft] = useState(initialSettings.pricing);
  const [paymentDraft, setPaymentDraft] = useState(initialSettings.payment);
  const [toast, setToast] = useState("");

  const refreshDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard");
    if (res.ok) {
      const data = await res.json();
      setStats(data.stats);
      setRecentOrders(data.recentOrders || []);
      setTransactions(data.recentTransactions || []);
      setAuditLogs(data.auditLogs || []);
      if (data.gateway) setGateway(data.gateway);
    }
  }, []);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  async function saveSection<K extends keyof SiteSettingsBundle>(
    section: K,
    value: SiteSettingsBundle[K]
  ) {
    setToast("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, value }),
    });
    const data = await res.json();
    if (!res.ok) {
      setToast(`Error: ${data.error || "Could not save settings."}`);
    } else {
      setSettings(data.settings);
      setPricingDraft(data.settings.pricing);
      setPaymentDraft(data.settings.payment);
      setToast(`Saved ${section} configuration successfully.`);
      refreshDashboard();
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  }

  const livePricingCalc = calculateFromSettings(pricingDraft, 1);
  const livePartialCalc = calculatePartialPayment(
    livePricingCalc.totalSellingPaisa,
    paymentDraft
  );
  const livePrepaidCalc = calculatePaymentMethodPricing(
    livePricingCalc.totalSellingPaisa,
    "prepaid",
    paymentDraft
  );

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "products", label: "Products", icon: Package },
    { id: "pricing", label: "Pricing & Offer", icon: BadgePercent },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "content", label: "Content & Policies", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#FFF8ED] text-[#252A27]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 border-b border-[#145B43] bg-[#073F30] text-[#FFF8ED]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo variant="light" compact href="/admin" />
            <span className="hidden rounded-full bg-[#145B43] px-3 py-1 text-[11px] font-bold tracking-wider text-[#FFF0DF] uppercase sm:inline-block">
              Admin Panel ({admin.role.replace("_", " ")})
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <span className="hidden text-[#FFF8ED]/75 md:inline">
              {admin.email}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-lg border border-[#FFF8ED]/25 px-3 py-1.5 font-semibold text-[#FFF8ED] hover:border-[#F47718] hover:text-[#F47718]"
            >
              Storefront
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg bg-[#F47718] px-3 py-1.5 font-bold text-[#FFFFFF] hover:bg-[#DC640C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-t border-[#FFF8ED]/10 bg-[#042B20]">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setToast("");
                    setActiveTab(item.id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-[#F47718] text-[#FFFFFF]"
                      : "text-[#FFF8ED]/80 hover:bg-[#145B43]/60 hover:text-[#FFFFFF]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        {toast && (
          <div className="mb-5 rounded-xl border border-[#145B43]/30 bg-[#E8F3EE] px-4 py-3 text-xs font-bold text-[#073F30]">
            {toast}
          </div>
        )}

        {/* =============================================================== */}
        {/* DASHBOARD OVERVIEW TAB                                          */}
        {/* =============================================================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Gateway Status Notice */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] px-5 py-4 text-xs">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#F47718]" />
                <div>
                  <span className="font-bold text-[#073F30]">
                    Payment Gateway: {gateway.provider.toUpperCase()}
                  </span>
                  <p className="text-[#535C57]">{gateway.statusMessage}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-bold ${
                  gateway.isSandbox
                    ? "bg-[#FFF0DF] text-[#F47718]"
                    : gateway.isConfigured
                    ? "bg-[#E8F3EE] text-[#073F30]"
                    : "bg-[#FEE2E2] text-[#991B1B]"
                }`}
              >
                {gateway.isSandbox
                  ? "Sandbox Mode"
                  : gateway.isConfigured
                  ? "Live Configured"
                  : "Needs Keys"}
              </span>
            </div>

            {/* KPI Stat Cards */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 tabular-nums">
              {[
                { label: "Total Orders", value: String(stats.totalOrders) },
                { label: "Today's Orders", value: String(stats.todayOrders) },
                {
                  label: "Total Order Revenue",
                  value: formatINRPaisa(stats.totalRevenuePaisa, {
                    forceDecimals: true,
                  }),
                },
                {
                  label: "Collected Online",
                  value: formatINRPaisa(stats.collectedRevenuePaisa, {
                    forceDecimals: true,
                  }),
                },
                { label: "Pending Orders", value: String(stats.pendingOrders) },
                {
                  label: "Delivered Orders",
                  value: String(stats.deliveredOrders),
                },
                { label: "COD Orders", value: String(stats.codOrders) },
                {
                  label: "Prepaid / Partial",
                  value: `${stats.prepaidOrders} / ${stats.partialOrders}`,
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 shadow-xs"
                >
                  <p className="text-[11px] font-bold tracking-wider text-[#535C57] uppercase">
                    {card.label}
                  </p>
                  <p className="mt-2 font-sans text-2xl font-extrabold tracking-tight text-[#073F30]">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Recent Orders */}
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-[#073F30]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-bold text-[#F47718] hover:underline"
                  >
                    View All &rarr;
                  </button>
                </div>
                <div className="mt-4 space-y-2.5 text-xs">
                  {recentOrders.length === 0 ? (
                    <p className="py-6 text-center text-[#535C57]">
                      No orders placed yet.
                    </p>
                  ) : (
                    recentOrders.slice(0, 6).map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between rounded-xl bg-[#FFF8ED] px-3.5 py-2.5"
                      >
                        <div>
                          <p className="font-mono font-bold text-[#073F30]">
                            {o.orderNumber}
                          </p>
                          <p className="text-[11px] text-[#535C57]">
                            {o.customerName} &bull; {o.paymentMethod.toUpperCase()}{" "}
                            ({o.paymentStatus})
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-bold text-[#073F30]">
                            {formatINRPaisa(o.totalSellingPaisa, {
                              forceDecimals: true,
                            })}
                          </p>
                          <span className="text-[11px] font-semibold text-[#F47718]">
                            {o.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Admin Audit Logs */}
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5">
                <h2 className="font-serif text-lg font-bold text-[#073F30]">
                  Security &amp; Audit Logs
                </h2>
                <div className="mt-4 max-h-72 space-y-2 overflow-y-auto text-xs">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-[#F0E6D6] px-3 py-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#073F30]">
                          {log.action}
                        </span>
                        <span className="text-[10px] text-[#535C57]">
                          {new Date(log.createdAt).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#535C57]">
                        By {log.adminEmail} &bull; {log.entityType}{" "}
                        {log.entityId ? `#${log.entityId}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* ORDERS TAB                                                      */}
        {/* =============================================================== */}
        {activeTab === "orders" && (
          <OrdersManager onOrderChanged={refreshDashboard} />
        )}

        {/* =============================================================== */}
        {/* PRODUCTS TAB                                                    */}
        {/* =============================================================== */}
        {activeTab === "products" && <ProductsManager />}

        {/* =============================================================== */}
        {/* PRICING & OFFER TAB                                             */}
        {/* =============================================================== */}
        {activeTab === "pricing" && (
          <div className="max-w-3xl rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-[#073F30]">
              Pricing &amp; Promotional Offer Management
            </h2>
            <p className="mt-1 text-xs text-[#535C57]">
              Changes recalculate selling price and savings dynamically on the
              server across the landing page, pricing section, and checkout.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block font-bold text-[#073F30]">
                  Combo MRP (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={pricingDraft.mrp}
                  onChange={(e) => {
                    const nextMrp = Number(e.target.value);
                    const nextDisc = computeDiscountPercent(
                      nextMrp,
                      pricingDraft.sellingPrice
                    );
                    setPricingDraft({
                      ...pricingDraft,
                      mrp: nextMrp,
                      discountPercent: nextDisc,
                    });
                  }}
                  className="w-full rounded-xl border border-[#D6C9B4] px-3.5 py-2.5 tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-bold text-[#073F30]">
                  Offer / COD Base Price (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={pricingDraft.sellingPrice}
                  onChange={(e) => {
                    const nextSelling = Number(e.target.value);
                    const nextDisc = computeDiscountPercent(
                      pricingDraft.mrp,
                      nextSelling
                    );
                    setPricingDraft({
                      ...pricingDraft,
                      sellingPrice: nextSelling,
                      discountPercent: nextDisc,
                    });
                  }}
                  className="w-full rounded-xl border border-[#D6C9B4] px-3.5 py-2.5 tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-bold text-[#073F30]">
                  Auto Discount (%)
                </label>
                <div className="rounded-xl border border-[#E6DAC6] bg-[#FFF0DF] px-3.5 py-2.5 font-extrabold text-[#F47718] tabular-nums">
                  {formatPercent(livePricingCalc.discountPercent)} OFF
                </div>
              </div>
            </div>

            {/* Live Server-Equivalent Calculation Preview */}
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-4 text-center tabular-nums">
              <div>
                <p className="text-[10px] font-bold text-[#535C57] uppercase">
                  Original MRP
                </p>
                <p className="mt-1 text-base font-bold text-[#535C57] line-through">
                  {formatINRPaisa(livePricingCalc.unitMrpPaisa)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#535C57] uppercase">
                  Selling Price
                </p>
                <p className="mt-1 font-sans text-xl font-extrabold tracking-tight text-[#073F30]">
                  {formatINRPaisa(livePricingCalc.unitSellingPaisa, {
                    forceDecimals: true,
                  })}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#535C57] uppercase">
                  Customer Saves
                </p>
                <p className="mt-1 text-base font-extrabold text-[#F47718]">
                  {formatINRPaisa(livePricingCalc.unitSavingsPaisa, {
                    forceDecimals: true,
                  })}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <label className="inline-flex items-center gap-2 font-bold text-[#073F30]">
                <input
                  type="checkbox"
                  checked={pricingDraft.offerActive}
                  onChange={(e) =>
                    setPricingDraft({
                      ...pricingDraft,
                      offerActive: e.target.checked,
                    })
                  }
                  className="accent-[#F47718]"
                />
                Promotional Discount Offer Active
              </label>

              <div>
                <label className="mb-1 block font-bold text-[#073F30]">
                  Top Announcement Strip Text
                </label>
                <input
                  type="text"
                  value={pricingDraft.promoStrip}
                  onChange={(e) =>
                    setPricingDraft({
                      ...pricingDraft,
                      promoStrip: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#073F30]">
                  Offer Banner Text
                </label>
                <input
                  type="text"
                  value={pricingDraft.offerBanner}
                  onChange={(e) =>
                    setPricingDraft({
                      ...pricingDraft,
                      offerBanner: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3.5 py-2.5"
                />
              </div>

              <button
                type="button"
                onClick={() => saveSection("pricing", pricingDraft)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F47718] px-6 py-3 font-extrabold text-[#FFFFFF] shadow-orange-glow hover:bg-[#DC640C]"
              >
                <Save className="h-4 w-4" />
                Save Pricing Configuration
              </button>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAYMENTS MANAGEMENT TAB                                         */}
        {/* =============================================================== */}
        {activeTab === "payments" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 text-xs shadow-xs sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-[#073F30]">
                Payment Methods &amp; Partial Payment Configuration
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { key: "codEnabled" as const, label: "Enable Cash on Delivery (COD)" },
                  { key: "prepaidEnabled" as const, label: "Enable Prepaid Online Payment" },
                  { key: "partialEnabled" as const, label: "Enable Partial Payment" },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-4 font-bold text-[#073F30]"
                  >
                    <input
                      type="checkbox"
                      checked={paymentDraft[toggle.key]}
                      onChange={(e) =>
                        setPaymentDraft({
                          ...paymentDraft,
                          [toggle.key]: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#F47718]"
                    />
                    {toggle.label}
                  </label>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Prepaid Extra Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    step="0.5"
                    value={paymentDraft.prepaidDiscountPercent}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        prepaidDiscountPercent: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2.5 tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Partial Extra Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    step="0.5"
                    value={paymentDraft.partialDiscountPercent}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        partialDiscountPercent: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2.5 tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Partial Booking Type
                  </label>
                  <select
                    value={paymentDraft.partialAdvanceType}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        partialAdvanceType: e.target.value as
                          | "fixed"
                          | "percentage",
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2.5"
                  >
                    <option value="fixed">Fixed Booking (₹)</option>
                    <option value="percentage">Percentage (%)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Booking Amount (
                    {paymentDraft.partialAdvanceType === "fixed" ? "₹" : "%"})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={paymentDraft.partialAdvanceValue}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        partialAdvanceValue: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2.5 tabular-nums"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Min Booking Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={paymentDraft.partialMinAdvance}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        partialMinAdvance: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2.5 tabular-nums"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#F47718]/30 bg-[#FFF0DF] p-4 sm:grid-cols-3 tabular-nums">
                <div>
                  <p className="font-bold text-[#073F30]">
                    Full Prepaid ({paymentDraft.prepaidDiscountPercent}% Extra OFF)
                  </p>
                  <p className="mt-0.5 text-[#145B43] font-extrabold">
                    Pay {formatINRPaisa(livePrepaidCalc.finalOrderTotalPaisa)} Online
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[#073F30]">
                    Partial ({paymentDraft.partialDiscountPercent}% Extra OFF)
                  </p>
                  <p className="mt-0.5 text-[#252A27]">
                    Total {formatINRPaisa(livePartialCalc.totalPaisa)} &bull;{" "}
                    <strong className="text-[#F47718]">
                      {formatINRPaisa(livePartialCalc.advancePaisa)} Booking
                    </strong>{" "}
                    + {formatINRPaisa(livePartialCalc.remainingPaisa)} COD
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[#073F30]">Cash on Delivery (0% Extra)</p>
                  <p className="mt-0.5 font-extrabold text-[#073F30]">
                    Pay {formatINRPaisa(livePricingCalc.totalSellingPaisa)} on Delivery
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Remaining Balance Collection Method Description
                  </label>
                  <textarea
                    rows={2}
                    value={paymentDraft.remainingCollectionMethod}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        remainingCollectionMethod: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    COD Customer Note
                  </label>
                  <input
                    type="text"
                    value={paymentDraft.codNote}
                    onChange={(e) =>
                      setPaymentDraft({
                        ...paymentDraft,
                        codNote: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => saveSection("payment", paymentDraft)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F47718] px-6 py-3 font-extrabold text-[#FFFFFF]"
                >
                  <Save className="h-4 w-4" />
                  Save Payment Settings
                </button>
              </div>
            </div>

            {/* Outstanding Balances + Transaction History */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 text-xs">
                <h3 className="font-serif text-lg font-bold text-[#073F30]">
                  Outstanding Balances
                </h3>
                <p className="mt-0.5 text-[#535C57]">
                  Total Open Balance:{" "}
                  <strong className="text-[#F47718] tabular-nums">
                    {formatINRPaisa(stats.outstandingBalancePaisa, {
                      forceDecimals: true,
                    })}
                  </strong>
                </p>
                <div className="mt-3 space-y-2">
                  {recentOrders
                    .filter((o) => o.remainingBalancePaisa > 0)
                    .map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between rounded-xl bg-[#FFF8ED] px-3 py-2 tabular-nums"
                      >
                        <div>
                          <p className="font-mono font-bold text-[#073F30]">
                            {o.orderNumber}
                          </p>
                          <p className="text-[11px] text-[#535C57]">
                            {o.customerName} &bull; {o.paymentMethod.toUpperCase()}{" "}
                            &bull; {o.paymentStatus}
                          </p>
                        </div>
                        <span className="font-extrabold text-[#F47718]">
                          {formatINRPaisa(o.remainingBalancePaisa, {
                            forceDecimals: true,
                          })}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 text-xs">
                <h3 className="font-serif text-lg font-bold text-[#073F30]">
                  Payment Transaction History
                </h3>
                <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                  {transactions.length === 0 ? (
                    <p className="py-6 text-center text-[#535C57]">
                      No online payment transactions recorded yet.
                    </p>
                  ) : (
                    transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between rounded-xl border border-[#F0E6D6] px-3 py-2 tabular-nums"
                      >
                        <div>
                          <p className="font-mono font-bold text-[#073F30]">
                            {tx.orderNumber}
                          </p>
                          <p className="text-[11px] text-[#535C57]">
                            {tx.gateway.toUpperCase()} &bull; {tx.paymentType}{" "}
                            &bull; {tx.gatewayPaymentId || tx.gatewayOrderId}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#073F30]">
                            {formatINRPaisa(tx.amountPaisa, {
                              forceDecimals: true,
                            })}
                          </p>
                          <span className="rounded bg-[#FFF0DF] px-2 py-0.5 text-[10px] font-extrabold text-[#F47718] uppercase">
                            {tx.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* WEBSITE CONTENT, FAQS & LEGAL POLICIES TAB                      */}
        {/* =============================================================== */}
        {activeTab === "content" && (
          <ContentAndPoliciesManager
            settings={settings}
            onSaveSection={saveSection}
          />
        )}
      </main>
    </div>
  );
}
