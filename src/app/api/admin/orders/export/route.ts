import { NextResponse } from "next/server";
import { extractClientIp, getCurrentAdmin, logAdminAction } from "@/lib/auth";
import { paisaToRupees } from "@/lib/pricing";
import { listOrdersFiltered } from "@/lib/repository";

export const dynamic = "force-dynamic";

function csvEscape(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const orders = listOrdersFiltered({
    search: searchParams.get("search") || undefined,
    status: searchParams.get("status") || undefined,
    paymentMethod: searchParams.get("paymentMethod") || undefined,
    paymentStatus: searchParams.get("paymentStatus") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    limit: 500,
  });

  const headers = [
    "Order ID",
    "Order Date",
    "Customer Name",
    "Mobile",
    "Email",
    "Address",
    "City",
    "State",
    "PIN Code",
    "Product",
    "Quantity",
    "Total MRP (INR)",
    "Discount %",
    "Total Selling Price (INR)",
    "Payment Method",
    "Payment Status",
    "Amount Paid (INR)",
    "Remaining Balance (INR)",
    "Order Status",
    "Courier",
    "Tracking Number",
    "Refund Status",
  ];

  const rows = orders.map((o) => [
    o.orderNumber,
    o.createdAt,
    o.customerName,
    o.customerMobile,
    o.customerEmail,
    `${o.addressHouse}, ${o.addressStreet}${o.addressLandmark ? ` (${o.addressLandmark})` : ""}`,
    o.addressCity,
    o.addressState,
    o.addressPincode,
    o.productName,
    o.quantity,
    paisaToRupees(o.totalMrpPaisa).toFixed(2),
    o.discountPercent,
    paisaToRupees(o.totalSellingPaisa).toFixed(2),
    o.paymentMethod.toUpperCase(),
    o.paymentStatus,
    paisaToRupees(o.amountPaidPaisa).toFixed(2),
    paisaToRupees(o.remainingBalancePaisa).toFixed(2),
    o.orderStatus,
    o.courierName,
    o.trackingNumber,
    o.refundStatus,
  ]);

  const csvContent = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ].join("\r\n");

  logAdminAction({
    admin,
    action: "ORDERS_EXPORTED_CSV",
    entityType: "order",
    details: { count: orders.length },
    ipAddress: extractClientIp(request),
  });

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stamina-boost-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
