import { NextResponse } from "next/server";
import { getOrderForTracking } from "@/lib/repository";
import { trackOrderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = trackOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Enter a valid Order ID and 10-digit mobile number.",
        },
        { status: 400 }
      );
    }

    const result = getOrderForTracking(
      parsed.data.orderNumber,
      parsed.data.mobile
    );
    if (!result) {
      return NextResponse.json(
        {
          error:
            "No order matched this Order ID and mobile number. Please verify both details and try again.",
        },
        { status: 404 }
      );
    }

    // Return customer-safe fields (omit internal admin notes and raw gateway signatures)
    const { order, history, transactions } = result;
    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        productName: order.productName,
        productImage: order.productImage,
        quantity: order.quantity,
        unitMrpPaisa: order.unitMrpPaisa,
        discountPercent: order.discountPercent,
        unitSellingPaisa: order.unitSellingPaisa,
        totalMrpPaisa: order.totalMrpPaisa,
        totalSellingPaisa: order.totalSellingPaisa,
        totalSavingsPaisa: order.totalSavingsPaisa,
        paymentMethod: order.paymentMethod,
        advanceRequiredPaisa: order.advanceRequiredPaisa,
        amountPaidPaisa: order.amountPaidPaisa,
        remainingBalancePaisa: order.remainingBalancePaisa,
        remainingCollectionMethod: order.remainingCollectionMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        customerName: order.customerName,
        addressCity: order.addressCity,
        addressState: order.addressState,
        addressPincode: order.addressPincode,
        courierName: order.courierName,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
        estimatedDelivery: order.estimatedDelivery,
        refundStatus: order.refundStatus,
        refundAmountPaisa: order.refundAmountPaisa,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
      history: history.map((h) => ({
        status: h.status,
        note: h.note,
        createdAt: h.createdAt,
      })),
      transactions: transactions.map((t) => ({
        gateway: t.gateway,
        gatewayPaymentId: t.gatewayPaymentId,
        paymentType: t.paymentType,
        amountPaisa: t.amountPaisa,
        status: t.status,
        createdAt: t.createdAt,
      })),
    });
  } catch (err) {
    console.error("[POST /api/orders/track]", err);
    return NextResponse.json(
      { error: "Unable to check order status right now." },
      { status: 500 }
    );
  }
}
