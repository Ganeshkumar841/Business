import { describe, expect, it } from "vitest";
import { calculateCartSummary, type CouponConfig, type DeliveryOptionConfig } from "../../features/pricing/cart-summary";

const standardDelivery: DeliveryOptionConfig = { id: "std", name: "Standard Delivery", feePaise: 4900 };
const pickupDelivery: DeliveryOptionConfig = { id: "pkp", name: "Pickup from East Godavari", feePaise: 0, isPickup: true };
const coupons: CouponConfig[] = [
  { code: "SATISH10", discountType: "PERCENT", discountValue: 10, minOrderPaise: 50000, maxUses: 10, usedCount: 2, active: true },
  { code: "MAXED", discountType: "FIXED", discountValue: 10000, minOrderPaise: 0, maxUses: 5, usedCount: 5, active: true },
  { code: "OLD", discountType: "PERCENT", discountValue: 20, minOrderPaise: 0, maxUses: 10, usedCount: 0, expiresAtIso: "2026-11-01T00:00:00Z", active: true }
];

describe("cart-summary arithmetic & free-shipping threshold", () => {
  it("unlocks free shipping at exactly ₹999 (99900 paise) and keeps it unlocked even after SATISH10", () => {
    const res = calculateCartSummary({
      lines: [{ variantId: "v1", productId: "p1", unitPricePaise: 99900, quantity: 1 }],
      freeShippingThresholdPaise: 99900,
      deliveryOption: standardDelivery,
      couponCode: "SATISH10",
      coupons
    });
    expect(res.subtotalPaise).toBe(99900);
    expect(res.freeShippingUnlocked).toBe(true);
    expect(res.freeShippingRemainingPaise).toBe(0);
    expect(res.couponApplied?.discountPaise).toBe(9990);
    expect(res.shippingPaise).toBe(0);
    expect(res.totalPaise).toBe(89910);
  });

  it("shows ₹1 remaining at ₹998 and charges standard ₹49 shipping", () => {
    const res = calculateCartSummary({
      lines: [{ variantId: "v1", productId: "p1", unitPricePaise: 99800, quantity: 1 }],
      freeShippingThresholdPaise: 99900,
      deliveryOption: standardDelivery,
      coupons
    });
    expect(res.freeShippingUnlocked).toBe(false);
    expect(res.freeShippingRemainingPaise).toBe(100);
    expect(res.shippingPaise).toBe(4900);
    expect(res.totalPaise).toBe(104700);
  });

  it("charges ₹0 for East Godavari pickup below threshold and rejects expired/maxed coupons", () => {
    const pickup = calculateCartSummary({
      lines: [{ variantId: "v1", productId: "p1", unitPricePaise: 32000, quantity: 1 }],
      freeShippingThresholdPaise: 99900,
      deliveryOption: pickupDelivery,
      couponCode: "MAXED",
      coupons
    });
    expect(pickup.shippingPaise).toBe(0);
    expect(pickup.couponError).toMatch(/usage limit/i);

    const expired = calculateCartSummary({
      lines: [{ variantId: "v1", productId: "p1", unitPricePaise: 60000, quantity: 1 }],
      freeShippingThresholdPaise: 99900,
      deliveryOption: standardDelivery,
      couponCode: "OLD",
      coupons,
      nowMs: new Date("2026-12-03T00:00:00Z").getTime()
    });
    expect(expired.couponError).toMatch(/expired/i);
  });
});
