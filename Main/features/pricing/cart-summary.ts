export interface CartSummaryLine {
  variantId: string;
  productId: string;
  unitPricePaise: number;
  quantity: number;
}

export interface CouponConfig {
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderPaise: number;
  maxDiscountPaise?: number | null;
  maxUses?: number | null;
  usedCount: number;
  startsAtIso?: string | null;
  expiresAtIso?: string | null;
  active: boolean;
}

export interface DeliveryOptionConfig {
  id: string;
  name: string;
  feePaise: number;
  isPickup?: boolean;
}

export interface CartSummaryResult {
  itemCount: number;
  subtotalPaise: number;
  freeShippingThresholdPaise: number;
  freeShippingUnlocked: boolean;
  freeShippingRemainingPaise: number;
  couponApplied: { code: string; discountPaise: number } | null;
  couponError: string | null;
  shippingPaise: number;
  totalPaise: number;
}

/**
 * Single source of truth for cart drawer, mobile bottom bar, and checkout.
 * Rule: Free-shipping threshold is measured on subtotal BEFORE coupon discounts.
 */
export function calculateCartSummary(params: {
  lines: CartSummaryLine[];
  freeShippingThresholdPaise: number;
  deliveryOption: DeliveryOptionConfig;
  couponCode?: string | null;
  coupons: CouponConfig[];
  nowMs?: number;
}): CartSummaryResult {
  const nowMs = params.nowMs ?? Date.now();
  const itemCount = params.lines.reduce((s, l) => s + Math.max(0, l.quantity), 0);
  const subtotalPaise = params.lines.reduce((s, l) => s + l.unitPricePaise * Math.max(0, l.quantity), 0);

  // Threshold checked BEFORE coupon discount
  const threshold = Math.max(0, params.freeShippingThresholdPaise);
  const freeShippingUnlocked = subtotalPaise > 0 && subtotalPaise >= threshold;
  const freeShippingRemainingPaise = freeShippingUnlocked ? 0 : Math.max(0, threshold - subtotalPaise);

  let couponApplied: CartSummaryResult["couponApplied"] = null;
  let couponError: string | null = null;
  const code = params.couponCode?.trim().toUpperCase();

  if (code) {
    const coupon = params.coupons.find((c) => c.code.toUpperCase() === code);
    if (!coupon) couponError = `Coupon "${code}" is not valid.`;
    else if (!coupon.active) couponError = `Coupon "${code}" is inactive.`;
    else if (coupon.startsAtIso && nowMs < new Date(coupon.startsAtIso).getTime()) couponError = `Coupon "${code}" has not started yet.`;
    else if (coupon.expiresAtIso && nowMs > new Date(coupon.expiresAtIso).getTime()) couponError = `Coupon "${code}" has expired.`;
    else if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) couponError = `Coupon "${code}" has reached its usage limit.`;
    else if (subtotalPaise < coupon.minOrderPaise) couponError = `Minimum order of ₹${Math.round(coupon.minOrderPaise / 100)} required for "${code}".`;
    else {
      let disc = coupon.discountType === "PERCENT"
        ? Math.round((subtotalPaise * coupon.discountValue) / 100)
        : Math.min(subtotalPaise, coupon.discountValue);
      if (coupon.maxDiscountPaise != null) disc = Math.min(disc, coupon.maxDiscountPaise);
      disc = Math.min(disc, subtotalPaise);
      couponApplied = { code: coupon.code.toUpperCase(), discountPaise: disc };
    }
  }

  const shippingPaise =
    subtotalPaise === 0 || params.deliveryOption.isPickup || freeShippingUnlocked
      ? 0
      : Math.max(0, params.deliveryOption.feePaise);

  const totalPaise = Math.max(0, subtotalPaise - (couponApplied?.discountPaise ?? 0)) + shippingPaise;

  return {
    itemCount,
    subtotalPaise,
    freeShippingThresholdPaise: threshold,
    freeShippingUnlocked,
    freeShippingRemainingPaise,
    couponApplied,
    couponError,
    shippingPaise,
    totalPaise
  };
}
