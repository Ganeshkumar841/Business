import crypto from "crypto";
import Razorpay from "razorpay";
import type { CreatePaymentOrderInput, CreatePaymentOrderResult, PaymentProvider, VerifyPaymentInput, WebhookEventResult } from "./types";

export class RazorpayProvider implements PaymentProvider {
  public readonly name = "razorpay";
  private readonly testMode: boolean;
  private readonly keyId: string;
  private readonly keySecret: string;
  private readonly webhookSecret: string;
  private client: Razorpay | null = null;

  constructor() {
    this.testMode = process.env.PAYMENT_TEST_MODE !== "false";
    this.keyId = process.env.RAZORPAY_KEY_ID ?? "rzp_test_placeholder";
    this.keySecret = process.env.RAZORPAY_KEY_SECRET ?? "test_secret";
    this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "test_webhook_secret";
    if (this.keyId && !this.keyId.includes("placeholder")) {
      this.client = new Razorpay({ key_id: this.keyId, key_secret: this.keySecret });
    }
  }

  async createOrder(input: CreatePaymentOrderInput): Promise<CreatePaymentOrderResult> {
    if (this.testMode && !this.client) {
      return {
        provider: this.name,
        providerOrderId: `order_test_${input.orderId.slice(-8)}`,
        amountPaise: input.amountPaise,
        currency: input.currency,
        testMode: true,
        publicKey: this.keyId
      };
    }
    const order = await this.client!.orders.create({
      amount: input.amountPaise,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes
    });
    return {
      provider: this.name,
      providerOrderId: order.id,
      amountPaise: Number(order.amount),
      currency: "INR",
      testMode: this.testMode,
      publicKey: this.keyId
    };
  }

  async verifyPayment(input: VerifyPaymentInput): Promise<boolean> {
    if (this.testMode && input.signature === "test_mode_verified") return true;
    const expected = crypto.createHmac("sha256", this.keySecret).update(`${input.providerOrderId}|${input.providerPaymentId}`).digest("hex");
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(input.signature));
  }

  async verifyWebhook(rawBody: string, signatureHeader: string): Promise<WebhookEventResult> {
    const expected = crypto.createHmac("sha256", this.webhookSecret).update(rawBody).digest("hex");
    const verified = signatureHeader.length === expected.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
    if (!verified) return { verified: false, eventType: "invalid" };
    const payload = JSON.parse(rawBody);
    return {
      verified: true,
      eventType: payload.event ?? "unknown",
      providerOrderId: payload.payload?.payment?.entity?.order_id,
      providerPaymentId: payload.payload?.payment?.entity?.id
    };
  }
}
