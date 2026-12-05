import { NextResponse } from "next/server";
import {
  createGatewayOrder,
  getGatewayPublicConfig,
} from "@/lib/payment-gateway";
import {
  createOrderServerValidated,
  createPaymentTransactionRecord,
} from "@/lib/repository";
import { checkoutSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Please check the required checkout fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // For online payments, verify gateway readiness BEFORE creating an order
    if (data.paymentMethod === "prepaid" || data.paymentMethod === "partial") {
      const gatewayConfig = getGatewayPublicConfig();
      if (!gatewayConfig.canAcceptOnlinePayments) {
        return NextResponse.json(
          {
            error:
              gatewayConfig.statusMessage ||
              "Online payments are temporarily unavailable. Please choose Cash on Delivery or try again later.",
          },
          { status: 503 }
        );
      }
    }

    const { order, isDuplicate } = createOrderServerValidated({
      idempotencyKey: data.idempotencyKey,
      productSlug: data.productSlug,
      quantity: data.quantity,
      paymentMethod: data.paymentMethod,
      customerName: data.customerName,
      customerMobile: data.customerMobile,
      customerEmail: data.customerEmail,
      addressHouse: data.addressHouse,
      addressStreet: data.addressStreet,
      addressLandmark: data.addressLandmark,
      addressCity: data.addressCity,
      addressState: data.addressState,
      addressPincode: data.addressPincode,
    });

    // COD works completely independently of the payment gateway
    if (order.paymentMethod === "cod") {
      return NextResponse.json(
        {
          order,
          isDuplicate,
          requiresOnlinePayment: false,
        },
        { status: isDuplicate ? 200 : 201 }
      );
    }

    // Prepaid or Partial online payment: create server-side gateway order
    const amountToChargePaisa =
      order.paymentMethod === "partial"
        ? order.advanceRequiredPaisa
        : order.totalSellingPaisa;

    const paymentType =
      order.paymentMethod === "partial" ? "partial_advance" : "prepaid";

    const gatewayOrder = await createGatewayOrder({
      orderNumber: order.orderNumber,
      amountPaisa: amountToChargePaisa,
      currency: "INR",
      customerName: order.customerName,
      customerMobile: order.customerMobile,
      customerEmail: order.customerEmail,
      paymentType,
    });

    const tx = createPaymentTransactionRecord({
      orderId: order.id,
      orderNumber: order.orderNumber,
      gateway: gatewayOrder.gateway,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
      idempotencyKey: `${order.idempotencyKey}:${paymentType}`,
      paymentType,
      amountPaisa: amountToChargePaisa,
      currency: gatewayOrder.currency,
      rawPayload: gatewayOrder.rawResponse,
    });

    return NextResponse.json(
      {
        order,
        isDuplicate,
        requiresOnlinePayment: true,
        paymentOrder: {
          gateway: gatewayOrder.gateway,
          gatewayOrderId: tx.gatewayOrderId,
          amountPaisa: tx.amountPaisa,
          currency: tx.currency,
          isSandbox: gatewayOrder.isSandbox,
          publicKey: gatewayOrder.publicKey,
          sandboxCheckoutToken: gatewayOrder.sandboxCheckoutToken,
        },
      },
      { status: isDuplicate ? 200 : 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to place order right now.";
    console.error("[POST /api/orders]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
