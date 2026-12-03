# Payments Module (`features/payments`)
All payment gateway logic and checkout payment UI live here so Satish Oils can swap or redesign payments without touching catalog, cart, or order code.
1. Implement `PaymentProvider` from `types.ts` (e.g., `phonepe-provider.ts` or `cashfree-provider.ts`).
2. Register the adapter in `index.ts` under `getPaymentProvider()`.
3. Update `components/PaymentSection.tsx` for any provider-specific fields.
