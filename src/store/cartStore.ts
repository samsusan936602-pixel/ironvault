"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";
import { refreshCartPrices } from "@/lib/cart-pricing";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variantValue?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantValue?: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (input) => {
        const item = refreshCartPrices([input])[0];
        const items = refreshCartPrices(get().items);
        const existing = items.find(
          (i) => i.productId === item.productId && i.variant?.value === item.variant?.value
        );
        if (existing) {
          set({
            items: items.map((i) =>
              i.productId === item.productId && i.variant?.value === item.variant?.value
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
            isOpen: true,
          });
        } else {
          set({ items: [...items, item], isOpen: true });
        }
      },
      removeItem: (productId, variantValue) =>
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.variant?.value === variantValue)
          ),
        }),
      updateQuantity: (productId, quantity, variantValue) =>
        set({
          items: get().items.map((i) =>
            i.productId === productId && i.variant?.value === variantValue
              ? { ...i, quantity: Math.max(1, quantity) }
              : i
          ),
        }),
      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      getSubtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: "ironvault-cart",
      skipHydration: true,
      merge: (persisted, current) => {
        const saved = persisted as Partial<CartState> | undefined;
        return {
          ...current,
          items: Array.isArray(saved?.items) ? refreshCartPrices(saved.items) : current.items,
          isOpen: saved?.isOpen === true,
        };
      },
    }
  )
);
