import { describe, expect, it } from "vitest";
import { calculateCartPricing, resolveVariantPricing, type CouponRule, type PricedVariantInput, type SaleRule } from "../../features/pricing/engine";

const coconut1L: PricedVariantInput = { variantId: "var_coc_1l", productId: "prod_coc", category: "OILS", basePricePaise: 62000, stock: 10, lowStockThreshold: 5, manuallySoldOut: false };
const avakay500g: PricedVariantInput = { variantId: "var_avk_500", productId: "prod_avk", category: "RAW_PANTRY", basePricePaise: 37500, stock: 3, lowStockThreshold: 5, manuallySoldOut: false };

describe("Satish Oils pricing & coupon engine", () => {
  it("applies most specific active sale (VARIANT > PRODUCT > CATEGORY) in IST", () => {
    const sales: SaleRule[] = [
      { id: "s_cat", name: "Oils 10%", scope: "CATEGORY", category: "OILS", discountType: "PERCENT", discountValue: 10, startsAtIso: "2026-12-01T00:00:00+05:30", endsAtIso: "2026-12-31T23:59:59+05:30", active: true },
      { id: "s_var", name: "1L Special 20%", scope: "VARIANT", variantId: "var_coc_1l", discountType: "PERCENT", discountValue: 20, startsAtIso: "2026-12-01T00:00:00+05:30", endsAtIso: "2026-12-31T23:59:59+05:30", active: true }
    ];
    const nowMs = new Date("2026-12-02T12:00:00+05:30").getTime();
    const res = resolveVariantPricing(coconut1L, sales, nowMs);
    expect(res.effectivePricePaise).toBe(49600);
    expect(res.discountPercent).toBe(20);
    expect(res.appliedSaleId).toBe("s_var");
  });

  it("ignores expired IST sales and detects LOW_STOCK and SOLD_OUT states", () => {
    const expiredSale: SaleRule = { id: "s_old", name: "Expired", scope: "CATEGORY", category: "RAW_PANTRY", discountType: "PERCENT", discountValue: 25, startsAtIso: "2026-11-01T00:00:00+05:30", endsAtIso: "2026-11-30T23:59:59+05:30", active: true };
    const nowMs = new Date("2026-12-02T10:00:00+05:30").getTime();
    expect(resolveVariantPricing(avakay500g, [expiredSale], nowMs).status).toBe("LOW_STOCK");
    expect(resolveVariantPricing({ ...avakay500g, stock: 0 }, [], nowMs).status).toBe("SOLD_OUT");
  });

  it("validates coupons and applies discount on post-sale subtotal before tax & shipping", () => {
    const coupons: CouponRule[] = [
      { code: "SATISH10", discountType: "PERCENT", discountValue: 10, minOrderPaise: 50000, maxUses: 100, usedCount: 5, perUserLimit: 1, active: true },
      { code: "MAXED", discountType: "FIXED", discountValue: 10000, minOrderPaise: 0, maxUses: 10, usedCount: 10, perUserLimit: 1, active: true }
    ];
    const ok = calculateCartPricing({ lines: [{ variant: coconut1L, quantity: 2 }], sales: [], couponCode: "SATISH10", coupons });
    expect(ok.couponApplied?.discountPaise).toBe(12400);
    expect(ok.shippingPaise).toBe(0);
    const maxed = calculateCartPricing({ lines: [{ variant: coconut1L, quantity: 1 }], sales: [], couponCode: "MAXED", coupons });
    expect(maxed.couponError?.reason).toBe("MAX_USES_REACHED");
  });
});
