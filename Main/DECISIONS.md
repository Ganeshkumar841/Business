# Architectural & Product Decisions — Satish Oils

| Area | Choice Made | Rationale |
| :--- | :--- | :--- |
| **Currency** | Integer paise (`pricePaise`) | Eliminates floating-point drift across sales, coupons, and GST. |
| **IST Sale Windows** | Dynamic `+05:30` timestamp checks | Exact activation/expiry without cron drift. |
| **Payment Module** | `PaymentProvider` interface + `RazorpayProvider` + isolated `PaymentSection.tsx` | Easy future redesign or gateway swap (Cashfree/PhonePe/Stripe). |
| **Oversell Guard** | Atomic Prisma `$transaction` with `stock >= qty` decrement | Prevents overselling during concurrent checkouts. |
| **Splash Screen** | Lightweight inline SVG Ganuga press (< 6 KB), 6 s, skippable after 1 s, `prefers-reduced-motion` aware | Fast, non-blocking, accessible. |
