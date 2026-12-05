import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/payment-gateway";
import {
  markPaymentTransactionStatus,
  markPaymentTransactionVerified,
} from "@/lib/repository";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature =
      request.headers.get("x-razorpay-signature") ||
      request.headers.get("x-webhook-signature");

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
          };
        };
      };
      gatewayOrderId?: string;
      gatewayPaymentId?: string;
    };

    const event = payload.event || "";
    const paymentEntity = payload.payload?.payment?.entity;
    const gatewayOrderId =
      paymentEntity?.order_id || payload.gatewayOrderId || "";
    const gatewayPaymentId =
      paymentEntity?.id || payload.gatewayPaymentId || "";

    if (!gatewayOrderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (event === "payment.captured" || event === "order.paid") {
      markPaymentTransactionVerified({
        gatewayOrderId,
        gatewayPaymentId: gatewayPaymentId || `webhook_${Date.now()}`,
        gatewaySignature: signature || "",
        verifiedVia: "webhook",
        rawPayload: payload as Record<string, unknown>,
      });
    } else if (event === "payment.failed") {
      markPaymentTransactionStatus({
        gatewayOrderId,
        status: "failed",
        note: "Payment failure confirmed via gateway webhook.",
        rawPayload: payload as Record<string, unknown>,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[POST /api/payments/webhook]", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 400 }
    );
  }
}
