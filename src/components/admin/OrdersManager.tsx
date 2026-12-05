"use client";

import { Download, Eye, RefreshCw, Search, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { formatINRPaisa, paisaToRupees } from "@/lib/pricing";
import {
  ORDER_STATUSES,
  type OrderRecord,
  type OrderStatus,
  PAYMENT_STATUSES,
  type PaymentStatus,
  type PaymentTransaction,
} from "@/lib/types";

export function OrdersManager({ onOrderChanged }: { onOrderChanged: () => void }) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [selectedTx, setSelectedTx] = useState<PaymentTransaction[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Editable modal fields
  const [editStatus, setEditStatus] = useState<OrderStatus>("Pending Confirmation");
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>("Pending");
  const [editCourier, setEditCourier] = useState("");
  const [editTrackingNo, setEditTrackingNo] = useState("");
  const [editTrackingUrl, setEditTrackingUrl] = useState("");
  const [editEta, setEditEta] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editRefundStatus, setEditRefundStatus] = useState("None");
  const [editRefundAmount, setEditRefundAmount] = useState("0");
  const [statusNote, setStatusNote] = useState("");

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (paymentMethodFilter !== "all")
      params.set("paymentMethod", paymentMethodFilter);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params.toString();
  }, [search, statusFilter, paymentMethodFilter, dateFrom, dateTo]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildQueryString();
      const res = await fetch(`/api/admin/orders${qs ? `?${qs}` : ""}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function openOrderModal(order: OrderRecord) {
    setSelectedOrder(order);
    setEditStatus(order.orderStatus);
    setEditPaymentStatus(order.paymentStatus);
    setEditCourier(order.courierName);
    setEditTrackingNo(order.trackingNumber);
    setEditTrackingUrl(order.trackingUrl);
    setEditEta(order.estimatedDelivery);
    setEditNotes(order.adminNotes);
    setEditRefundStatus(order.refundStatus || "None");
    setEditRefundAmount(String(paisaToRupees(order.refundAmountPaisa)));
    setStatusNote("");
    setSaveMsg("");

    const res = await fetch(`/api/admin/orders/${order.id}`);
    if (res.ok) {
      const data = await res.json();
      setSelectedOrder(data.order);
      setSelectedTx(data.transactions || []);
    }
  }

  async function saveOrderUpdates(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderStatus: editStatus,
          paymentStatus: editPaymentStatus,
          courierName: editCourier,
          trackingNumber: editTrackingNo,
          trackingUrl: editTrackingUrl,
          estimatedDelivery: editEta,
          adminNotes: editNotes,
          refundStatus: editRefundStatus,
          refundAmount: Number(editRefundAmount) || 0,
          statusNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMsg(`Error: ${data.error || "Update failed"}`);
      } else {
        setSelectedOrder(data.order);
        setSaveMsg("Order updated successfully.");
        fetchOrders();
        onOrderChanged();
      }
    } finally {
      setSaving(false);
    }
  }

  const exportUrl = `/api/admin/orders/export${
    buildQueryString() ? `?${buildQueryString()}` : ""
  }`;

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#535C57]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, name, mobile, PIN..."
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 py-2.5 pl-9 pr-3 text-xs text-[#252A27]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3 py-2.5 text-xs text-[#252A27]"
          >
            <option value="all">All Order Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={paymentMethodFilter}
            onChange={(e) => setPaymentMethodFilter(e.target.value)}
            className="rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3 py-2.5 text-xs text-[#252A27]"
          >
            <option value="all">All Payment Methods</option>
            <option value="cod">Cash on Delivery</option>
            <option value="prepaid">Prepaid</option>
            <option value="partial">Partial Payment</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
            className="rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3 py-2.5 text-xs text-[#252A27]"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="Filter to date"
            className="rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3 py-2.5 text-xs text-[#252A27]"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E6D6] pt-3">
          <p className="text-xs text-[#535C57]">
            Showing <strong className="text-[#073F30]">{orders.length}</strong>{" "}
            orders
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DAC6] px-3 py-1.5 text-xs font-semibold text-[#073F30] hover:bg-[#FFF8ED]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <a
              href={exportUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#073F30] px-3.5 py-1.5 text-xs font-bold text-[#FFF8ED] hover:bg-[#145B43]"
            >
              <Download className="h-3.5 w-3.5 text-[#F47718]" />
              Export CSV
            </a>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left text-xs">
            <thead className="bg-[#073F30] text-[#FFF8ED]">
              <tr>
                <th className="px-4 py-3 font-semibold">Order ID / Date</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Qty &amp; Total</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Paid / Balance</th>
                <th className="px-4 py-3 font-semibold">Order Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E6D6] tabular-nums">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#535C57]">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#535C57]">
                    No orders match your current filters.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FFF8ED]/60">
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-[#073F30]">
                        {o.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#535C57]">
                        {new Date(o.createdAt).toLocaleString("en-IN", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#252A27]">
                        {o.customerName}
                      </p>
                      <p className="text-[11px] text-[#535C57]">
                        +91 {o.customerMobile} &bull; {o.addressCity} (
                        {o.addressPincode})
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#073F30]">
                        {formatINRPaisa(o.totalSellingPaisa, {
                          forceDecimals: true,
                        })}
                      </p>
                      <p className="text-[11px] text-[#535C57]">
                        Qty: {o.quantity}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md bg-[#FFF8ED] px-2 py-0.5 font-bold text-[#073F30] uppercase">
                        {o.paymentMethod}
                      </span>
                      <p
                        className={`mt-1 text-[11px] font-bold ${
                          o.paymentStatus === "Paid"
                            ? "text-[#145B43]"
                            : o.paymentStatus === "Failed" ||
                              o.paymentStatus === "Refunded"
                            ? "text-[#991B1B]"
                            : "text-[#F47718]"
                        }`}
                      >
                        {o.paymentStatus}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[#145B43]">
                        Paid:{" "}
                        {formatINRPaisa(o.amountPaidPaisa, {
                          forceDecimals: true,
                        })}
                      </p>
                      <p className="font-semibold text-[#F47718]">
                        Bal:{" "}
                        {formatINRPaisa(o.remainingBalancePaisa, {
                          forceDecimals: true,
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          o.orderStatus === "Delivered"
                            ? "bg-[#E8F3EE] text-[#073F30]"
                            : o.orderStatus === "Cancelled" ||
                              o.orderStatus === "Refunded"
                            ? "bg-[#FEE2E2] text-[#991B1B]"
                            : "bg-[#FFF0DF] text-[#073F30]"
                        }`}
                      >
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openOrderModal(o)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#FFF0DF] px-3 py-1.5 font-bold text-[#073F30] hover:bg-[#F47718] hover:text-[#FFFFFF]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Management Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#073F30]/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between bg-[#073F30] px-6 py-4 text-[#FFF8ED]">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-[#F47718] uppercase">
                  Manage Order
                </p>
                <h3 className="font-mono text-lg font-bold">
                  {selectedOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-[#145B43] p-1.5 text-[#FFF8ED]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6 text-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/70 p-4">
                  <p className="font-bold text-[#073F30] uppercase">Customer</p>
                  <p className="mt-1.5 text-sm font-bold text-[#252A27]">
                    {selectedOrder.customerName}
                  </p>
                  <p className="text-[#535C57]">
                    Mobile: +91 {selectedOrder.customerMobile}
                  </p>
                  {selectedOrder.customerEmail && (
                    <p className="text-[#535C57]">
                      Email: {selectedOrder.customerEmail}
                    </p>
                  )}
                  <p className="mt-2 text-[#252A27]">
                    {selectedOrder.addressHouse}, {selectedOrder.addressStreet}
                    {selectedOrder.addressLandmark
                      ? `, ${selectedOrder.addressLandmark}`
                      : ""}
                    <br />
                    {selectedOrder.addressCity}, {selectedOrder.addressState} –{" "}
                    {selectedOrder.addressPincode}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/70 p-4 tabular-nums">
                  <p className="font-bold text-[#073F30] uppercase">
                    Financial Summary
                  </p>
                  <p className="mt-1.5 font-semibold text-[#252A27]">
                    {selectedOrder.productName} &times; {selectedOrder.quantity}
                  </p>
                  <p className="mt-1 text-[#535C57]">
                    Total MRP: {formatINRPaisa(selectedOrder.totalMrpPaisa)} (
                    {selectedOrder.discountPercent}% OFF)
                  </p>
                  <p className="font-bold text-[#073F30]">
                    Total Selling:{" "}
                    {formatINRPaisa(selectedOrder.totalSellingPaisa, {
                      forceDecimals: true,
                    })}
                  </p>
                  <p className="text-[#145B43]">
                    Amount Paid:{" "}
                    {formatINRPaisa(selectedOrder.amountPaidPaisa, {
                      forceDecimals: true,
                    })}
                  </p>
                  <p className="font-bold text-[#F47718]">
                    Remaining Balance:{" "}
                    {formatINRPaisa(selectedOrder.remainingBalancePaisa, {
                      forceDecimals: true,
                    })}
                  </p>
                </div>
              </div>

              {/* Update Form */}
              <form
                onSubmit={saveOrderUpdates}
                className="space-y-4 rounded-2xl border border-[#E6DAC6] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Order Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as OrderStatus)
                      }
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Payment Status
                    </label>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) =>
                        setEditPaymentStatus(e.target.value as PaymentStatus)
                      }
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Courier Name
                    </label>
                    <input
                      type="text"
                      value={editCourier}
                      onChange={(e) => setEditCourier(e.target.value)}
                      placeholder="e.g. Delhivery / BlueDart"
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Tracking Number (AWB)
                    </label>
                    <input
                      type="text"
                      value={editTrackingNo}
                      onChange={(e) => setEditTrackingNo(e.target.value)}
                      placeholder="AWB / Tracking ID"
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Tracking URL
                    </label>
                    <input
                      type="url"
                      value={editTrackingUrl}
                      onChange={(e) => setEditTrackingUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Estimated Delivery
                    </label>
                    <input
                      type="text"
                      value={editEta}
                      onChange={(e) => setEditEta(e.target.value)}
                      placeholder="e.g. 3–5 business days"
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Refund Status
                    </label>
                    <select
                      value={editRefundStatus}
                      onChange={(e) => setEditRefundStatus(e.target.value)}
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                    >
                      <option value="None">None</option>
                      <option value="Requested">Requested</option>
                      <option value="Processing">Processing</option>
                      <option value="Completed">Completed</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#073F30]">
                      Refund Amount (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editRefundAmount}
                      onChange={(e) => setEditRefundAmount(e.target.value)}
                      className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Status Timeline Note (Visible to Customer)
                  </label>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Optional note when changing status..."
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 text-xs"
                  />
                </div>

                {saveMsg && (
                  <p className="rounded-xl bg-[#E8F3EE] px-3 py-2 font-semibold text-[#073F30]">
                    {saveMsg}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="rounded-xl border border-[#E6DAC6] px-4 py-2 font-bold text-[#073F30]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#F47718] px-5 py-2 font-extrabold text-[#FFFFFF] hover:bg-[#DC640C] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Order Changes"}
                  </button>
                </div>
              </form>

              {/* Payment Transactions */}
              {selectedTx.length > 0 && (
                <div className="rounded-2xl border border-[#E6DAC6] p-4">
                  <p className="font-bold text-[#073F30] uppercase">
                    Payment Transactions
                  </p>
                  <div className="mt-2 space-y-2">
                    {selectedTx.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8ED] px-3 py-2"
                      >
                        <div>
                          <span className="font-mono font-bold text-[#073F30]">
                            {tx.gatewayOrderId}
                          </span>
                          {tx.gatewayPaymentId && (
                            <span className="ml-2 font-mono text-[#535C57]">
                              ({tx.gatewayPaymentId})
                            </span>
                          )}
                          <p className="text-[11px] text-[#535C57]">
                            {tx.gateway.toUpperCase()} &bull; {tx.paymentType}{" "}
                            &bull; Verified via: {tx.verifiedVia || "pending"}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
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
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
