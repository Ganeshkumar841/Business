"use client";

import React, { useMemo, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { DialogSheet } from "@/components/ui/DialogSheet";
import { calculateCartSummary, type CouponConfig, type DeliveryOptionConfig } from "@/features/pricing/cart-summary";
import { computeCategoryCounts, fuzzySearchProducts, rankBestSellers, sortSoldOutLast, type StoreCategory } from "@/features/catalog/ranking";

export interface StorefrontVariant {
  id: string;
  label: string;
  pricePaise: number;
  stock: number;
  manuallySoldOut: boolean;
}

export interface StorefrontProduct {
  id: string;
  name: string;
  slug: string;
  category: StoreCategory;
  shortDescription: string;
  imagePath: string;
  featureOnHome: boolean;
  variants: StorefrontVariant[];
}

interface Props {
  products: StorefrontProduct[];
  announcementText: string;
  freeShippingThresholdPaise: number;
  shippingOrigin: string;
  fssaiNumber: string | null;
  deliveryOptions: DeliveryOptionConfig[];
  coupons: CouponConfig[];
}

function formatINR(paise: number) {
  return "₹" + Math.round(paise / 100).toLocaleString("en-IN");
}

export function StorefrontClient({
  products,
  announcementText,
  freeShippingThresholdPaise,
  shippingOrigin,
  fssaiNumber,
  deliveryOptions,
  coupons
}: Props) {
  const [category, setCategory] = useState<"ALL" | StoreCategory>("ALL");
  const [search, setSearch] = useState("");
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.variants[1]?.id ?? p.variants[0]?.id ?? ""]))
  );
  const [cart, setCart] = useState<Array<{ productId: string; variantId: string; quantity: number }>>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [deliveryId, setDeliveryId] = useState(deliveryOptions[0]?.id ?? "std");

  const counts = useMemo(() => computeCategoryCounts(products), [products]);
  const searched = useMemo(() => fuzzySearchProducts(products, search), [products, search]);
  const bestSellers = useMemo(() => (!search && category === "ALL" ? rankBestSellers(products, []) : []), [products, search, category]);

  const deliveryOption = deliveryOptions.find((d) => d.id === deliveryId) ?? deliveryOptions[0] ?? { id: "std", name: "Standard Delivery", feePaise: 4900 };

  const summary = useMemo(() => {
    const lines = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        if (!prod || !variant) return null;
        return { variantId: variant.id, productId: prod.id, unitPricePaise: variant.pricePaise, quantity: item.quantity };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    return calculateCartSummary({
      lines,
      freeShippingThresholdPaise,
      deliveryOption,
      couponCode: appliedCoupon,
      coupons
    });
  }, [cart, products, freeShippingThresholdPaise, deliveryOption, appliedCoupon, coupons]);

  const addToBag = (productId: string, variantId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === variantId);
      return existing
        ? prev.map((i) => (i.variantId === variantId ? { ...i, quantity: i.quantity + 1 } : i))
        : [...prev, { productId, variantId, quantity: 1 }];
    });
  };

  const updateQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.variantId === variantId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const renderCard = (product: StorefrontProduct, isBestSeller = false) => {
    const selId = selectedVariants[product.id] ?? product.variants[0]?.id;
    const variant = product.variants.find((v) => v.id === selId) ?? product.variants[0];
    if (!variant) return null;
    const soldOut = variant.manuallySoldOut || variant.stock <= 0;

    return (
      <article key={`${isBestSeller ? "bs-" : ""}${product.id}`} className="bg-light-surface-container-lowest rounded border border-light-outline-variant overflow-hidden flex flex-col">
        <div className="relative aspect-square bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-center p-4">
          <img src={product.imagePath} alt={product.name} className="w-full h-full object-cover" />
          {isBestSeller && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-sm bg-sesame-gold text-light-on-secondary-container font-mono text-[10px] font-semibold uppercase">
              Best Seller
            </span>
          )}
        </div>
        <div className="p-4 flex-1 flex flex-col gap-3">
          <h3 className="font-display text-lg font-semibold text-light-on-surface">{product.name}</h3>
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((v) => {
              const active = v.id === variant.id;
              const vSold = v.manuallySoldOut || v.stock <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariants((s) => ({ ...s, [product.id]: v.id }))}
                  className={`min-h-[34px] px-2.5 py-1 rounded-full font-mono text-[11px] border transition ${
                    active ? "border-light-primary bg-light-primary text-white" : "border-light-outline-variant bg-light-surface text-light-on-surface-variant"
                  } ${vSold ? "line-through opacity-45" : ""}`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
          <div className="mt-auto pt-2 flex items-end justify-between gap-2">
            <div>
              <div className="font-mono text-base font-semibold tabular-nums">{formatINR(variant.pricePaise)}</div>
              <div className="text-[11px] text-light-on-surface-variant">Incl. taxes</div>
            </div>
            {soldOut ? (
              <span className="min-h-[44px] px-3.5 inline-flex items-center rounded bg-light-surface-container text-xs font-semibold text-light-on-surface-variant">
                Sold out
              </span>
            ) : (
              <button
                type="button"
                onClick={() => addToBag(product.id, variant.id)}
                className="min-h-[44px] px-4 rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-guntur-crimson transition"
              >
                Add {variant.label}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  const sections: Array<{ key: StoreCategory; title: string }> = [
    { key: "OILS", title: "Oils" },
    { key: "PANTRY", title: "Pantry" },
    { key: "SPICES_AVAKAY", title: "Spices & Avakay" }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-light-primary text-light-on-primary text-xs py-2 px-4 text-center">{announcementText}</div>

      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <a href="/" className="shrink-0"><BrandLogo /></a>
          <div className="order-3 sm:order-2 w-full sm:flex-1 sm:max-w-lg">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coconut oil, sesame, thelagapindi, avakay..."
              aria-label="Search products"
              className="w-full min-h-[44px] px-4 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm"
            />
          </div>
          <div className="order-2 sm:order-3 flex items-center gap-2">
            <a href="/api/auth/signin" className="min-h-[44px] px-3.5 inline-flex items-center rounded border border-light-outline-variant bg-white text-xs font-semibold">
              Sign In
            </a>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="min-h-[44px] px-4 rounded bg-light-primary text-white text-xs font-semibold flex items-center gap-2"
            >
              <span>Bag</span>
              <span className="font-mono px-1.5 py-0.5 rounded-sm bg-sesame-gold text-light-on-secondary-container text-[11px]">
                {summary.itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-10">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {([
            ["ALL", `All (${counts.ALL})`],
            ["OILS", `Oils (${counts.OILS})`],
            ["PANTRY", `Pantry (${counts.PANTRY})`],
            ["SPICES_AVAKAY", `Spices & Avakay (${counts.SPICES_AVAKAY})`]
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`shrink-0 min-h-[44px] px-4 rounded-full text-xs font-semibold border ${
                category === key ? "bg-light-primary text-white border-light-primary" : "bg-white border-light-outline-variant"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {bestSellers.length >= 4 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">Best Sellers</h2>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((p) => renderCard(p, true))}
            </div>
          </section>
        )}

        {sections
          .filter((s) => category === "ALL" || category === s.key)
          .map((sec) => {
            const list = sortSoldOutLast(searched.filter((p) => p.category === sec.key));
            if (list.length === 0) return null;
            return (
              <section key={sec.key} className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">{sec.title}</h2>
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  {list.map((p) => renderCard(p, false))}
                </div>
              </section>
            );
          })}
      </main>

      <footer className="bg-light-inverse-surface text-light-inverse-on-surface py-10 px-4 mt-12">
        <div className="max-w-[1280px] mx-auto flex flex-wrap justify-between gap-6 text-xs">
          <div>
            <div className="font-display text-xl font-semibold text-white">Satish Oils</div>
            <p className="mt-1 opacity-75">Dispatched from {shippingOrigin}.</p>
            {fssaiNumber && <p className="mt-2 font-mono text-sesame-gold">FSSAI: {fssaiNumber}</p>}
          </div>
          <div className="opacity-75">© 2026 Satish Oils. All rights reserved.</div>
        </div>
      </footer>

      <DialogSheet open={bagOpen} onOpenChange={setBagOpen} title="Your Bag">
        <div className="px-5 py-2.5 bg-light-surface-container-low border-b border-light-outline-variant text-xs">
          {summary.freeShippingUnlocked
            ? <span className="font-mono text-success font-semibold">Free shipping unlocked</span>
            : <span>Add <strong className="font-mono">{formatINR(summary.freeShippingRemainingPaise)}</strong> for free shipping</span>}
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <p className="text-center text-sm text-light-on-surface-variant py-12">Your bag is empty.</p>
          ) : (
            cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              const v = prod?.variants.find((x) => x.id === item.variantId);
              if (!prod || !v) return null;
              return (
                <div key={v.id} className="p-3 rounded border border-light-outline-variant bg-white flex justify-between items-center gap-3">
                  <div>
                    <div className="text-sm font-semibold">{prod.name}</div>
                    <div className="font-mono text-xs text-light-on-surface-variant">{v.label} · {formatINR(v.pricePaise)}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" onClick={() => updateQty(v.id, -1)} className="w-7 h-7 rounded border border-light-outline-variant">−</button>
                      <span className="font-mono text-xs">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(v.id, 1)} className="w-7 h-7 rounded border border-light-outline-variant">+</button>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-semibold">{formatINR(v.pricePaise * item.quantity)}</div>
                </div>
              );
            })
          )}
        </div>
        {cart.length > 0 && (
          <div className="p-5 border-t border-light-outline-variant space-y-3 bg-white">
            <form onSubmit={(e) => { e.preventDefault(); setAppliedCoupon(couponInput.trim() || null); }} className="flex gap-2">
              <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Discount code (SATISH10)" className="flex-1 min-h-[40px] px-3 rounded border border-light-outline-variant font-mono text-xs uppercase" />
              <button type="submit" className="px-4 rounded bg-light-inverse-surface text-white text-xs font-semibold">Apply</button>
            </form>
            {summary.couponError && <p className="text-xs text-light-error">{summary.couponError}</p>}
            <select value={deliveryId} onChange={(e) => setDeliveryId(e.target.value)} className="w-full min-h-[40px] px-2.5 rounded border border-light-outline-variant text-xs">
              {deliveryOptions.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.isPickup || summary.freeShippingUnlocked ? "FREE" : formatINR(o.feePaise)})</option>)}
            </select>
            <div className="text-xs space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">{formatINR(summary.subtotalPaise)}</span></div>
              {summary.couponApplied && <div className="flex justify-between text-success"><span>Discount ({summary.couponApplied.code})</span><span className="font-mono">−{formatINR(summary.couponApplied.discountPaise)}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span className="font-mono">{summary.shippingPaise === 0 ? "FREE" : formatINR(summary.shippingPaise)}</span></div>
              <div className="flex justify-between font-bold text-sm pt-1"><span>Total</span><span className="font-mono text-light-primary">{formatINR(summary.totalPaise)}</span></div>
            </div>
            <button type="button" className="w-full min-h-[48px] rounded bg-light-primary text-white text-sm font-semibold">
              Checkout · {formatINR(summary.totalPaise)}
            </button>
          </div>
        )}
      </DialogSheet>
    </div>
  );
}
