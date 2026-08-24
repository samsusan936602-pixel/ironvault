"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import { X, Plus, Minus, ShoppingBag } from "lucide-react";

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-[91] w-full max-w-md bg-[#0A0A0A] border-l border-[#1A1A1D] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#1A1A1D]">
              <h2 className="font-display text-2xl tracking-wider text-[#E5E5E7]">YOUR CART</h2>
              <button onClick={closeCart} className="text-[#A1A1A6] hover:text-[#E5E5E7] transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag size={48} className="text-[#2C2C2E] mb-4" />
                  <p className="text-[#A1A1A6] text-sm mb-6">Your cart is empty</p>
                  <Link href="/shop/rider-essentials" onClick={closeCart} className="btn-industrial bg-[#FF6B1A] text-white hover:bg-[#E55A0F] px-8 py-3 rounded-sm text-xs uppercase tracking-wider glow-cta">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.div
                        key={`${item.productId}-${item.variant?.value || ""}`}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="flex gap-4 p-3 bg-[#1A1A1D] border border-[#2C2C2E] rounded-sm"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-sm flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm text-[#E5E5E7] truncate">{item.name}</h3>
                          {item.variant && <p className="text-xs text-[#A1A1A6] mt-0.5">{item.variant.name}: {item.variant.value}</p>}
                          <p className="text-xs text-[#8E8E93] mt-0.5 font-mono">{item.sku}</p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2">
                              <button onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variant?.value)} className="w-7 h-7 flex items-center justify-center bg-[#232323] hover:bg-[#2C2C2E] rounded-sm transition-colors">
                                <Minus size={14} className="text-[#A1A1A6]" />
                              </button>
                              <span className="text-sm text-[#E5E5E7] w-8 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variant?.value)} className="w-7 h-7 flex items-center justify-center bg-[#232323] hover:bg-[#2C2C2E] rounded-sm transition-colors">
                                <Plus size={14} className="text-[#A1A1A6]" />
                              </button>
                            </div>
                            <span className="text-sm font-medium text-[#FF6B1A]">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                          <button onClick={() => removeItem(item.productId, item.variant?.value)} className="text-xs text-[#8E8E93] hover:text-[#D32F2F] transition-colors mt-1">
                            Remove
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#1A1A1D] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm uppercase tracking-wider text-[#A1A1A6]">Subtotal</span>
                  <span className="font-display text-2xl text-[#E5E5E7]">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-xs text-[#8E8E93]">Shipping and taxes calculated at checkout</p>
                <Link href="/checkout" onClick={closeCart} className="btn-industrial bg-[#FF6B1A] text-white hover:bg-[#E55A0F] w-full px-8 py-4 rounded-sm text-sm uppercase tracking-wider glow-cta text-center block">
                  Checkout
                </Link>
                <button onClick={closeCart} className="w-full text-xs text-[#A1A1A6] hover:text-[#E5E5E7] uppercase tracking-wider transition-colors">
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
