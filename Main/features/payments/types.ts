export interface CreatePaymentOrderInput {
  orderId: string;
  amountPaise: number;
  currency: "INR";
  receipt: string;
  customerEmail: string;
  notes?: Record<string, string>;
}

export interface CreatePaymentOrderResult {
  provider: string;
  providerOrderId: string;
  amountPaise: number;
  currency: "INR";
  testMode: boolean;
  publicKey: string;
}

export interface VerifyPaymentInput {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface WebhookEventResult {
  verified: boolean;
  eventType: string;
  providerOrderId?: string;
  providerPaymentId?: string;
}

export interface PaymentProvider {
  readonly name: string;
  createOrder(input: CreatePaymentOrderInput): Promise<CreatePaymentOrderResult>;
  verifyPayment(input: VerifyPaymentInput): Promise<boolean>;
  verifyWebhook(rawBody: string, signatureHeader: string): Promise<WebhookEventResult>;
}
