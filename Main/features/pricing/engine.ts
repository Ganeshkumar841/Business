export type CategoryKey = "OILS" | "RAW_PANTRY";
export type SaleScope = "VARIANT" | "PRODUCT" | "CATEGORY";
export type DiscountType = "PERCENT" | "FIXED";

export interface PricedVariantInput {
  variantId: string;
  productId: string;
  category: CategoryKey;
  basePricePaise: number;
  stock: number;
  lowStockThreshold: number;
  manuallySoldOut: boolean;
  archived?: boolean;
}

export interface SaleRule {
  id: string;
  name: string;
  scope: SaleScope;
  category?: CategoryKey | null;
  productId?: string | null;
  variantId?: string | null;
  discountType: DiscountType;
  discountValue: number;
  startsAtIso: string;
  endsAtIso: string;
  active: boolean;
}

export interface CouponRule {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderPaise: number;
  maxDiscountPaise?: number | null;
  maxUses?: number | null;
  usedCount: number;
  perUserLimit: number;
  userRedemptionCount?: number;
  expiresAtIso?: string | null;
  applicableCategories?: CategoryKey[];
  applicableProductIds?: string[];
  active: boolean;
}

export interface CartLineInput {
  variant: PricedVariantInput;
  quantity: number;
  lastSeenEffectivePaise?: number;
}

export interface ResolvedVariantPrice {
  status: "AVAILABLE" | "LOW_STOCK" | "SOLD_OUT" | "ARCHIVED";
  basePricePaise: number;
  effectivePricePaise: number;
  discountPercent: number;
  appliedSaleId: string | null;
  appliedSaleName: string | null;
}

export type CouponRejectionReason =
  | "INVALID" | "INACTIVE" | "EXPIRED" | "MIN_ORDER_NOT_MET"
  | "MAX_USES_REACHED" | "USER_LIMIT_REACHED" | "NOT_APPLICABLE";

export interface CartPricingResult {
  lines: Array<{
    variantId: string;
    requestedQty: number;
    adjustedQty: number;
    stockReduced: boolean;
    priceChanged: boolean;
    pricing: ResolvedVariantPrice;
    lineBasePaise: number;
    lineEffectivePaise: number;
  }>;
  baseSubtotalPaise: number;
  saleSavingsPaise: number;
  postSaleSubtotalPaise: number;
  couponApplied: { code: string; discountPaise: number } | null;
  couponError: { reason: CouponRejectionReason; message: string } | null;
  taxPaise: number;
  shippingPaise: number;
  freeShippingRemainingPaise: number;
  totalPaise: number;
  notices: string[];
}

export function parseTimestampMs(iso: string): number {
  const normalized = /[zZ]|[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}+05:30`;
  return new Date(normalized).getTime();
}

export function isSaleActiveAt(sale: SaleRule, nowMs: number): boolean {
  if (!sale.active) return false;
  const start = parseTimestampMs(sale.startsAtIso);
  const end = parseTimestampMs(sale.endsAtIso);
  return Number.isFinite(start) && Number.isFinite(end) && nowMs >= start && nowMs <= end;
}

function applyDiscount(basePaise: number, type: DiscountType, value: number): number {
  if (type === "PERCENT") {
    const pct = Math.max(0, Math.min(95, value));
    return Math.max(0, Math.round(basePaise * (1 - pct / 100)));
  }
  return Math.max(0, basePaise - Math.max(0, value));
}

export function resolveVariantPricing(
  variant: PricedVariantInput,
  sales: SaleRule[],
  nowMs: number = Date.now()
): ResolvedVariantPrice {
  const status: ResolvedVariantPrice["status"] = variant.archived
    ? "ARCHIVED"
    : variant.manuallySoldOut || variant.stock <= 0
      ? "SOLD_OUT"
      : variant.stock <= variant.lowStockThreshold
        ? "LOW_STOCK"
        : "AVAILABLE";

  const activeSales = sales.filter((s) => isSaleActiveAt(s, nowMs));
  const variantSales = activeSales.filter((s) => s.scope === "VARIANT" && s.variantId === variant.variantId);
  const productSales = activeSales.filter((s) => s.scope === "PRODUCT" && s.productId === variant.productId);
  const categorySales = activeSales.filter((s) => s.scope === "CATEGORY" && s.category === variant.category);
  const candidates = variantSales.length > 0 ? variantSales : productSales.length > 0 ? productSales : categorySales;

  let bestPrice = variant.basePricePaise;
  let chosenSale: SaleRule | null = null;
  for (const sale of candidates) {
    const candidatePrice = applyDiscount(variant.basePricePaise, sale.discountType, sale.discountValue);
    if (candidatePrice < bestPrice) {
      bestPrice = candidatePrice;
      chosenSale = sale;
    }
  }

  const discountPercent =
    variant.basePricePaise > 0 && bestPrice < variant.basePricePaise
      ? Math.round(((variant.basePricePaise - bestPrice) / variant.basePricePaise) * 100)
      : 0;

  return {
    status,
    basePricePaise: variant.basePricePaise,
    effectivePricePaise: bestPrice,
    discountPercent,
    appliedSaleId: chosenSale?.id ?? null,
    appliedSaleName: chosenSale?.name ?? null
  };
}

export function calculateCartPricing(params: {
  lines: CartLineInput[];
  sales: SaleRule[];
  couponCode?: string | null;
  coupons: CouponRule[];
  nowMs?: number;
  taxRate?: number;
  freeShippingThresholdPaise?: number;
  shippingFeePaise?: number;
}): CartPricingResult {
  const nowMs = params.nowMs ?? Date.now();
  const taxRate = params.taxRate ?? 0.05;
  const freeShippingThresholdPaise = params.freeShippingThresholdPaise ?? 99900;
  const shippingFeePaise = params.shippingFeePaise ?? 7900;
  const notices: string[] = [];

  const resolvedLines = params.lines.map((line) => {
    const pricing = resolveVariantPricing(line.variant, params.sales, nowMs);
    const maxAllowed = pricing.status === "SOLD_OUT" || pricing.status === "ARCHIVED" ? 0 : Math.max(0, line.variant.stock);
    const adjustedQty = Math.min(Math.max(0, line.quantity), maxAllowed);
    const stockReduced = adjustedQty < line.quantity;
    if (stockReduced) {
      notices.push(adjustedQty === 0 ? "An item in your cart went out of stock." : `Quantity adjusted to ${adjustedQty} due to limited stock.`);
    }
    const priceChanged = line.lastSeenEffectivePaise !== undefined && line.lastSeenEffectivePaise !== pricing.effectivePricePaise;
    if (priceChanged) notices.push("Prices were updated to reflect active offers.");

    return {
      variantId: line.variant.variantId,
      requestedQty: line.quantity,
      adjustedQty,
      stockReduced,
      priceChanged,
      pricing,
      lineBasePaise: pricing.basePricePaise * adjustedQty,
      lineEffectivePaise: pricing.effectivePricePaise * adjustedQty
    };
  });

  const baseSubtotalPaise = resolvedLines.reduce((sum, l) => sum + l.lineBasePaise, 0);
  const postSaleSubtotalPaise = resolvedLines.reduce((sum, l) => sum + l.lineEffectivePaise, 0);
  const saleSavingsPaise = Math.max(0, baseSubtotalPaise - postSaleSubtotalPaise);

  let couponApplied: CartPricingResult["couponApplied"] = null;
  let couponError: CartPricingResult["couponError"] = null;

  const trimmedCode = params.couponCode?.trim().toUpperCase();
  if (trimmedCode) {
    const coupon = params.coupons.find((c) => c.code.toUpperCase() === trimmedCode);
    if (!coupon) couponError = { reason: "INVALID", message: `Coupon "${trimmedCode}" is not valid.` };
    else if (!coupon.active) couponError = { reason: "INACTIVE", message: `Coupon "${trimmedCode}" is inactive.` };
    else if (coupon.expiresAtIso && nowMs > parseTimestampMs(coupon.expiresAtIso)) couponError = { reason: "EXPIRED", message: `Coupon "${trimmedCode}" has expired.` };
    else if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) couponError = { reason: "MAX_USES_REACHED", message: `Coupon "${trimmedCode}" has reached max redemptions.` };
    else if (coupon.userRedemptionCount != null && coupon.userRedemptionCount >= coupon.perUserLimit) couponError = { reason: "USER_LIMIT_REACHED", message: `You already used "${trimmedCode}".` };
    else {
      const hasCat = (coupon.applicableCategories?.length ?? 0) > 0;
      const hasProd = (coupon.applicableProductIds?.length ?? 0) > 0;
      const eligiblePaise = resolvedLines.reduce((sum, line, idx) => {
        if (line.adjustedQty <= 0) return sum;
        const v = params.lines[idx].variant;
        return (!hasCat || coupon.applicableCategories!.includes(v.category)) &&
          (!hasProd || coupon.applicableProductIds!.includes(v.productId))
          ? sum + line.lineEffectivePaise
          : sum;
      }, 0);

      if (eligiblePaise <= 0) couponError = { reason: "NOT_APPLICABLE", message: `Coupon "${trimmedCode}" does not apply to items in your cart.` };
      else if (postSaleSubtotalPaise < coupon.minOrderPaise) couponError = { reason: "MIN_ORDER_NOT_MET", message: `Minimum order of ₹${(coupon.minOrderPaise / 100).toFixed(0)} required for "${trimmedCode}".` };
      else {
        let discountPaise = coupon.discountType === "PERCENT"
          ? Math.round((eligiblePaise * coupon.discountValue) / 100)
          : Math.min(eligiblePaise, coupon.discountValue);
        if (coupon.maxDiscountPaise != null) discountPaise = Math.min(discountPaise, coupon.maxDiscountPaise);
        discountPaise = Math.min(discountPaise, postSaleSubtotalPaise);
        couponApplied = { code: coupon.code.toUpperCase(), discountPaise };
      }
    }
  }

  const discountedSubtotalPaise = Math.max(0, postSaleSubtotalPaise - (couponApplied?.discountPaise ?? 0));
  const taxPaise = Math.round(discountedSubtotalPaise * taxRate);
  const shippingPaise = discountedSubtotalPaise === 0 || discountedSubtotalPaise >= freeShippingThresholdPaise ? 0 : shippingFeePaise;
  const freeShippingRemainingPaise = discountedSubtotalPaise >= freeShippingThresholdPaise ? 0 : Math.max(0, freeShippingThresholdPaise - discountedSubtotalPaise);

  return {
    lines: resolvedLines,
    baseSubtotalPaise,
    saleSavingsPaise,
    postSaleSubtotalPaise,
    couponApplied,
    couponError,
    taxPaise,
    shippingPaise,
    freeShippingRemainingPaise,
    totalPaise: discountedSubtotalPaise + taxPaise + shippingPaise,
    notices: Array.from(new Set(notices))
  };
}
