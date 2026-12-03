"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface GuestCartItem {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  lastSeenEffectivePaise: number;
}

interface CartStore {
  items: GuestCartItem[];
  couponCode: string | null;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: GuestCartItem) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  setCouponCode: (code: string | null) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,
      drawerOpen: false,
      setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
      addItem: (incoming) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === incoming.variantId);
          const next = existing
            ? state.items.map((i) => i.variantId === incoming.variantId ? { ...i, quantity: i.quantity + incoming.quantity } : i)
            : [...state.items, incoming];
          return { items: next, drawerOpen: true };
        }),
      updateQty: (variantId, qty) =>
        set((state) => ({
          items: qty <= 0 ? state.items.filter((i) => i.variantId !== variantId) : state.items.map((i) => (i.variantId === variantId ? { ...i, quantity: qty } : i))
        })),
      removeItem: (variantId) => set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),
      setCouponCode: (couponCode) => set({ couponCode }),
      clearCart: () => set({ items: [], couponCode: null })
    }),
    { name: "satish-oils-cart-v1" }
  )
);
