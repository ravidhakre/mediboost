import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  logAdminAction,
} from "@/lib/auth";
import {
  getOrderById,
  getOrderTransactions,
  updateOrderAdmin,
} from "@/lib/repository";
import type { OrderStatus, PaymentStatus } from "@/lib/types";
import { adminOrderUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const order = getOrderById(Number(id));
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const transactions = getOrderTransactions(order.id);
  return NextResponse.json({ order, transactions });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const orderId = Number(id);
    const body = await request.json();
    const parsed = adminOrderUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const updated = updateOrderAdmin(
      orderId,
      {
        orderStatus: parsed.data.orderStatus as OrderStatus | undefined,
        paymentStatus: parsed.data.paymentStatus as PaymentStatus | undefined,
        courierName: parsed.data.courierName,
        trackingNumber: parsed.data.trackingNumber,
        trackingUrl: parsed.data.trackingUrl,
        estimatedDelivery: parsed.data.estimatedDelivery,
        adminNotes: parsed.data.adminNotes,
        refundStatus: parsed.data.refundStatus,
        refundAmount: parsed.data.refundAmount,
        statusNote: parsed.data.statusNote,
      },
      admin.email
    );

    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    logAdminAction({
      admin,
      action: "ORDER_UPDATED",
      entityType: "order",
      entityId: updated.orderNumber,
      details: parsed.data as Record<string, unknown>,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to update order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
