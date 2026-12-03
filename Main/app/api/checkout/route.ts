import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkoutSchema } from "@/lib/validators";
import { calculateCartPricing } from "@/features/pricing/engine";
import { getPaymentProvider } from "@/features/payments";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check your checkout details.", issues: parsed.error.flatten() }, { status: 400 });
    }
    const data = parsed.data;
    const variantIds = data.items.map((i) => i.variantId);

    const result = await prisma.$transaction(async (tx) => {
      const variants = await tx.productVariant.findMany({ where: { id: { in: variantIds } }, include: { product: true } });
      const activeSales = await tx.sale.findMany({ where: { active: true } });
      const activeCoupons = await tx.coupon.findMany({ where: { active: true } });

      const lines = data.items.map((item) => {
        const v = variants.find((x) => x.id === item.variantId);
        if (!v || v.product.archived || v.manuallySoldOut || v.stock < item.quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${v?.product.name ?? item.variantId}`);
        }
        return {
          variant: {
            variantId: v.id, productId: v.productId, category: v.product.category,
            basePricePaise: v.pricePaise, stock: v.stock, lowStockThreshold: v.lowStockThreshold, manuallySoldOut: v.manuallySoldOut
          },
          quantity: item.quantity
        };
      });

      const pricing = calculateCartPricing({
        lines,
        sales: activeSales.map((s) => ({
          id: s.id, name: s.name, scope: s.scope, category: s.category, productId: s.productId, variantId: s.variantId,
          discountType: s.discountType, discountValue: s.discountValue,
          startsAtIso: s.startsAtUtc.toISOString(), endsAtIso: s.endsAtUtc.toISOString(), active: s.active
        })),
        couponCode: data.couponCode,
        coupons: activeCoupons.map((c) => ({
          code: c.code, discountType: c.discountType, discountValue: c.discountValue,
          minOrderPaise: c.minOrderPaise, maxDiscountPaise: c.maxDiscountPaise,
          maxUses: c.maxUses, usedCount: c.usedCount, perUserLimit: c.perUserLimit,
          expiresAtIso: c.expiresAtUtc?.toISOString() ?? null,
          applicableCategories: c.applicableCategories, applicableProductIds: c.applicableProductIds, active: c.active
        }))
      });

      for (const item of data.items) {
        const updated = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } }
        });
        if (updated.count === 0) throw new Error(`INSUFFICIENT_STOCK:${item.variantId}`);
      }

      const orderNumber = `SO-${Date.now().toString().slice(-6)}`;
      const order = await tx.order.create({
        data: {
          orderNumber, customerEmail: data.customerEmail, customerName: data.customerName, customerPhone: data.customerPhone,
          shippingAddressJson: data.address, deliveryNotes: data.deliveryNotes,
          subtotalPaise: pricing.baseSubtotalPaise, saleSavingsPaise: pricing.saleSavingsPaise,
          couponCode: pricing.couponApplied?.code ?? null, couponDiscountPaise: pricing.couponApplied?.discountPaise ?? 0,
          taxPaise: pricing.taxPaise, shippingPaise: pricing.shippingPaise, totalPaise: pricing.totalPaise,
          items: {
            create: pricing.lines.map((line) => {
              const v = variants.find((x) => x.id === line.variantId)!;
              return {
                variantId: v.id, productName: v.product.name, variantLabel: v.label,
                quantity: line.adjustedQty, unitBasePaise: line.pricing.basePricePaise, unitEffectivePaise: line.pricing.effectivePricePaise
              };
            })
          }
        }
      });

      if (pricing.couponApplied) {
        await tx.coupon.update({ where: { code: pricing.couponApplied.code }, data: { usedCount: { increment: 1 } } });
      }
      return order;
    });

    const provider = getPaymentProvider();
    const paymentOrder = await provider.createOrder({
      orderId: result.id, amountPaise: result.totalPaise, currency: "INR", receipt: result.orderNumber, customerEmail: result.customerEmail
    });
    return NextResponse.json({ order: result, payment: paymentOrder }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json({ error: "One or more items just ran out of stock. Please review your cart." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create order right now." }, { status: 500 });
  }
}
