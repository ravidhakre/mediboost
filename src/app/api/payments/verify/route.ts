import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSandboxSignedPaymentId,
  verifyPaymentSignature,
} from "@/lib/payment-gateway";
import {
  getOrderById,
  getTransactionByGatewayOrderId,
  markPaymentTransactionStatus,
  markPaymentTransactionVerified,
} from "@/lib/repository";

const verifyPaymentSchema = z.object({
  gatewayOrderId: z.string().trim().min(4).max(128),
  gatewayPaymentId: z.string().trim().max(128).optional().default(""),
  gatewaySignature: z.string().trim().max(256).optional().default(""),
  sandboxCheckoutToken: z.string().trim().max(256).optional(),
  outcome: z.enum(["success", "failed", "pending"]).default("success"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const {
      gatewayOrderId,
      gatewayPaymentId,
      gatewaySignature,
      sandboxCheckoutToken,
      outcome,
    } = parsed.data;

    const tx = getTransactionByGatewayOrderId(gatewayOrderId);
    if (!tx) {
      return NextResponse.json(
        { error: "Payment transaction record not found." },
        { status: 404 }
      );
    }

    const order = getOrderById(tx.orderId);
    if (!order) {
      return NextResponse.json(
        { error: "Associated order not found." },
        { status: 404 }
      );
    }

    // Handle explicit failed or pending payment outcomes
    if (outcome === "failed" || outcome === "pending") {
      const updated = markPaymentTransactionStatus({
        gatewayOrderId,
        status: outcome,
        note:
          outcome === "failed"
            ? "Online payment failed or was cancelled at gateway."
            : "Online payment is pending bank confirmation.",
        rawPayload: { outcome, timestamp: new Date().toISOString() },
      });
      return NextResponse.json({
        verified: false,
        status: outcome,
        order: updated.order,
        transaction: {
          gateway: updated.transaction.gateway,
          gatewayOrderId: updated.transaction.gatewayOrderId,
          status: updated.transaction.status,
          amountPaisa: updated.transaction.amountPaisa,
        },
      });
    }

    // In non-production sandbox mode, generate a server-signed sandbox payment ID only after verifying the sandboxCheckoutToken
    let finalPaymentId = gatewayPaymentId;
    let finalSignature = gatewaySignature;

    if (tx.gateway === "sandbox") {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { error: "Sandbox payment verification is forbidden in production." },
          { status: 403 }
        );
      }
      if (!finalPaymentId) {
        const signed = createSandboxSignedPaymentId(gatewayOrderId);
        finalPaymentId = signed.gatewayPaymentId;
        finalSignature = signed.gatewaySignature;
      }
    }

    const isValid = verifyPaymentSignature({
      gateway: tx.gateway,
      gatewayOrderId,
      gatewayPaymentId: finalPaymentId,
      gatewaySignature: finalSignature,
      sandboxCheckoutToken,
      orderNumber: order.orderNumber,
      amountPaisa: tx.amountPaisa,
    });

    if (!isValid) {
      markPaymentTransactionStatus({
        gatewayOrderId,
        status: "failed",
        note: "Server-side payment signature verification failed.",
        rawPayload: { reason: "signature_mismatch" },
      });
      return NextResponse.json(
        {
          verified: false,
          error: "Payment signature verification failed. Order was not marked paid.",
        },
        { status: 400 }
      );
    }

    const result = markPaymentTransactionVerified({
      gatewayOrderId,
      gatewayPaymentId: finalPaymentId,
      gatewaySignature: finalSignature,
      verifiedVia: tx.gateway === "sandbox" ? "sandbox_test" : "signature",
      rawPayload: {
        gatewayPaymentId: finalPaymentId,
        verifiedAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      verified: true,
      alreadyVerified: result.alreadyVerified,
      order: result.order,
      transaction: {
        gateway: result.transaction.gateway,
        gatewayOrderId: result.transaction.gatewayOrderId,
        gatewayPaymentId: result.transaction.gatewayPaymentId,
        status: result.transaction.status,
        amountPaisa: result.transaction.amountPaisa,
        verifiedVia: result.transaction.verifiedVia,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    console.error("[POST /api/payments/verify]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
