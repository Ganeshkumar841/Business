import { RazorpayProvider } from "./razorpay-provider";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  const selected = process.env.PAYMENT_PROVIDER ?? "razorpay";
  switch (selected) {
    case "razorpay":
    default:
      return new RazorpayProvider();
  }
}
export * from "./types";
