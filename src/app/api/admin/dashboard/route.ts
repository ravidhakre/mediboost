import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getGatewayPublicConfig } from "@/lib/payment-gateway";
import {
  getDashboardStats,
  listAuditLogs,
  listOrdersFiltered,
  listPaymentTransactions,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    stats: getDashboardStats(),
    recentOrders: listOrdersFiltered({ limit: 10 }),
    recentTransactions: listPaymentTransactions(30),
    auditLogs: listAuditLogs(40),
    gateway: getGatewayPublicConfig(),
  });
}
