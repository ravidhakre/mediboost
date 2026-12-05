import crypto from "node:crypto";

export type GatewayProvider = "sandbox" | "razorpay" | "cashfree" | "custom";

export interface GatewayPublicConfig {
  provider: GatewayProvider;
  isSandbox: boolean;
  isConfigured: boolean;
  canAcceptOnlinePayments: boolean;
  publicKey: string | null;
  statusMessage: string;
}

export interface CreateGatewayOrderInput {
  orderNumber: string;
  amountPaisa: number;
  currency?: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  paymentType: "prepaid" | "partial_advance";
}

export interface CreateGatewayOrderResult {
  gateway: GatewayProvider;
  gatewayOrderId: string;
  amountPaisa: number;
  currency: string;
  isSandbox: boolean;
  publicKey: string | null;
  /**
   * Only generated in non-production sandbox mode so the sandbox checkout dialog
   * can demonstrate genuine HMAC signature verification on the server.
   */
  sandboxCheckoutToken?: string;
  rawResponse: Record<string, unknown>;
}

function getGatewayEnv() {
  const rawGateway = (process.env.PAYMENT_GATEWAY || "").trim().toLowerCase();
  const key = (process.env.PAYMENT_KEY || "").trim();
  const secret = (process.env.PAYMENT_SECRET || "").trim();
  const webhookSecret = (process.env.PAYMENT_WEBHOOK_SECRET || "").trim();
  const isProduction = process.env.NODE_ENV === "production";

  let provider: GatewayProvider = "sandbox";
  if (
    rawGateway === "razorpay" ||
    rawGateway === "cashfree" ||
    rawGateway === "custom"
  ) {
    provider = rawGateway;
  } else {
    provider = "sandbox";
  }

  return { provider, key, secret, webhookSecret, isProduction };
}

export function getGatewayPublicConfig(): GatewayPublicConfig {
  const { provider, key, secret, isProduction } = getGatewayEnv();

  if (provider === "sandbox") {
    if (isProduction) {
      return {
        provider: "sandbox",
        isSandbox: true,
        isConfigured: false,
        canAcceptOnlinePayments: false,
        publicKey: null,
        statusMessage:
          "Online payment gateway credentials are not configured for production. Please configure PAYMENT_GATEWAY, PAYMENT_KEY, PAYMENT_SECRET, and PAYMENT_WEBHOOK_SECRET.",
      };
    }

    return {
      provider: "sandbox",
      isSandbox: true,
      isConfigured: true,
      canAcceptOnlinePayments: true,
      publicKey: "sb_sandbox_test_mode",
      statusMessage:
        "Sandbox / Test Mode active (development only). Configure live PAYMENT_GATEWAY credentials before production launch.",
    };
  }

  const isConfigured = Boolean(key && secret);
  return {
    provider,
    isSandbox: false,
    isConfigured,
    canAcceptOnlinePayments: isConfigured,
    publicKey: isConfigured ? key : null,
    statusMessage: isConfigured
      ? `${provider.toUpperCase()} payment gateway configured.`
      : `${provider.toUpperCase()} credentials missing in server environment variables.`,
  };
}

function getSandboxSigningSecret(): string {
  return (
    process.env.PAYMENT_WEBHOOK_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    "sandbox-local-hmac-key"
  );
}

export async function createGatewayOrder(
  input: CreateGatewayOrderInput
): Promise<CreateGatewayOrderResult> {
  const { provider, key, secret, isProduction } = getGatewayEnv();
  const currency = input.currency || "INR";

  if (provider === "sandbox") {
    if (isProduction) {
      throw new Error(
        "Sandbox payment mode is disabled in production. Configure a live payment gateway."
      );
    }

    const gatewayOrderId = `sb_order_${crypto.randomBytes(8).toString("hex")}`;
    const sandboxCheckoutToken = crypto
      .createHmac("sha256", getSandboxSigningSecret())
      .update(`${gatewayOrderId}|${input.orderNumber}|${input.amountPaisa}`)
      .digest("hex");

    return {
      gateway: "sandbox",
      gatewayOrderId,
      amountPaisa: input.amountPaisa,
      currency,
      isSandbox: true,
      publicKey: "sb_sandbox_test_mode",
      sandboxCheckoutToken,
      rawResponse: {
        mode: "sandbox",
        orderNumber: input.orderNumber,
        amountPaisa: input.amountPaisa,
        currency,
      },
    };
  }

  if (provider === "razorpay") {
    if (!key || !secret) {
      throw new Error(
        "Razorpay credentials (PAYMENT_KEY and PAYMENT_SECRET) are not configured."
      );
    }

    const basicAuth = Buffer.from(`${key}:${secret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: input.amountPaisa,
        currency,
        receipt: input.orderNumber,
        notes: {
          orderNumber: input.orderNumber,
          paymentType: input.paymentType,
          customerMobile: input.customerMobile,
        },
      }),
    });

    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok || typeof data.id !== "string") {
      throw new Error(
        `Payment gateway order creation failed: ${JSON.stringify(data)}`
      );
    }

    return {
      gateway: "razorpay",
      gatewayOrderId: data.id,
      amountPaisa: input.amountPaisa,
      currency,
      isSandbox: false,
      publicKey: key,
      rawResponse: data,
    };
  }

  throw new Error(
    `Gateway provider "${provider}" requires provider-specific adapter configuration in src/lib/payment-gateway.ts.`
  );
}

/**
 * Verifies payment signature server-side.
 * NEVER trusts frontend payment status without cryptographic verification.
 */
export function verifyPaymentSignature(params: {
  gateway: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
  sandboxCheckoutToken?: string;
  orderNumber?: string;
  amountPaisa?: number;
}): boolean {
  const { secret, isProduction } = getGatewayEnv();

  if (params.gateway === "sandbox") {
    if (isProduction) return false;
    // In sandbox mode, verify the server-issued HMAC token tied to the exact order + amount
    if (
      !params.sandboxCheckoutToken ||
      !params.orderNumber ||
      !params.amountPaisa
    ) {
      return false;
    }

    const expectedToken = crypto
      .createHmac("sha256", getSandboxSigningSecret())
      .update(
        `${params.gatewayOrderId}|${params.orderNumber}|${params.amountPaisa}`
      )
      .digest("hex");

    const expectedBuf = Buffer.from(expectedToken, "hex");
    const providedBuf = Buffer.from(params.sandboxCheckoutToken, "hex");
    if (
      expectedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      return false;
    }

    // Also verify gatewaySignature if provided
    if (params.gatewaySignature) {
      const expectedSig = crypto
        .createHmac("sha256", getSandboxSigningSecret())
        .update(`${params.gatewayOrderId}|${params.gatewayPaymentId}`)
        .digest("hex");
      const a = Buffer.from(expectedSig, "hex");
      const b = Buffer.from(params.gatewaySignature, "hex");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return false;
      }
    }
    return true;
  }

  if (params.gateway === "razorpay") {
    if (!secret || !params.gatewaySignature) return false;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${params.gatewayOrderId}|${params.gatewayPaymentId}`)
      .digest("hex");

    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(params.gatewaySignature, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  return false;
}

/**
 * Verifies incoming payment gateway webhooks via HMAC-SHA256.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const { webhookSecret, provider, isProduction } = getGatewayEnv();
  if (!signatureHeader) return false;

  const secret =
    webhookSecret || (!isProduction && provider === "sandbox" ? getSandboxSigningSecret() : "");
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(signatureHeader.trim(), "utf8");
  return (
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf)
  );
}

export function createSandboxSignedPaymentId(gatewayOrderId: string): {
  gatewayPaymentId: string;
  gatewaySignature: string;
} {
  const gatewayPaymentId = `sb_pay_${crypto.randomBytes(8).toString("hex")}`;
  const gatewaySignature = crypto
    .createHmac("sha256", getSandboxSigningSecret())
    .update(`${gatewayOrderId}|${gatewayPaymentId}`)
    .digest("hex");
  return { gatewayPaymentId, gatewaySignature };
}
