"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Plus, Minus, X, ShoppingBag, ArrowRight } from "lucide-react";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getSubtotal, clearCart } = useCartStore();
  const subtotal = getSubtotal();
  const shipping = subtotal >= 99 ? 0 : 7.95;
  const tax = 0;
  const total = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="text-[#2C2C2E] mx-auto mb-6" />
          <h1 className="font-display text-4xl text-[#E5E5E7] mb-4">Your Cart is Empty</h1>
          <p className="text-[#A1A1A6] mb-8">Looks like you haven't added any gear yet.</p>
          <Button href="/shop/rider-essentials" size="lg" className="glow-cta">Start Shopping <ArrowRight size={18} /></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
      <h1 className="font-display text-5xl mb-8"><span className="metal-text">YOUR CART</span></h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={`${item.productId}-${item.variant?.value || ""}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="flex gap-4 p-4 bg-[#1A1A1D] border border-[#2C2C2E] rounded-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-sm flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <Link href={`/product/${item.slug}`} className="text-sm font-medium text-[#E5E5E7] hover:text-[#FF6B1A] transition-colors">{item.name}</Link>
                    <button onClick={() => removeItem(item.productId, item.variant?.value)} className="text-[#8E8E93] hover:text-[#D32F2F] transition-colors"><X size={18} /></button>
                  </div>
                  {item.variant && <p className="text-xs text-[#A1A1A6] mb-1">{item.variant.name}: {item.variant.value}</p>}
                  <p className="text-xs text-[#8E8E93] font-mono mb-3">{item.sku}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center bg-[#0A0A0A] border border-[#2C2C2E] rounded-sm">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variant?.value)} className="w-8 h-8 flex items-center justify-center text-[#A1A1A6] hover:text-[#E5E5E7]"><Minus size={14} /></button>
                      <span className="w-10 text-center text-sm text-[#E5E5E7]">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variant?.value)} className="w-8 h-8 flex items-center justify-center text-[#A1A1A6] hover:text-[#E5E5E7]"><Plus size={14} /></button>
                    </div>
                    <span className="font-display text-xl text-[#FF6B1A]">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <button onClick={clearCart} className="text-xs text-[#8E8E93] hover:text-[#D32F2F] uppercase tracking-wider transition-colors">Clear Cart</button>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card-industrial p-6 rounded-sm sticky top-24">
            <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">ORDER SUMMARY</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm"><span className="text-[#A1A1A6]">Subtotal</span><span className="text-[#E5E5E7]">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[#A1A1A6]">Shipping</span><span className="text-[#E5E5E7]">{shipping === 0 ? "FREE" : formatPrice(shipping)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[#A1A1A6]">Tax</span><span className="text-[#E5E5E7]">{formatPrice(tax)}</span></div>
              <div className="divider-metal" />
              <div className="flex justify-between"><span className="text-sm uppercase tracking-wider text-[#A1A1A6]">Total</span><span className="font-display text-2xl text-[#FF6B1A]">{formatPrice(total)}</span></div>
            </div>
            {subtotal < 99 && (
              <p className="text-xs text-[#FFC107] mb-4">Add {formatPrice(99 - subtotal)} more for FREE shipping!</p>
            )}
            <a href="/checkout" className="btn-industrial bg-[#FF6B1A] text-white px-8 py-4 w-full flex items-center justify-center gap-2 glow-cta mb-3">Checkout <ArrowRight size={18} /></a>
            <Link href="/shop/rider-essentials" className="block text-center text-xs text-[#A1A1A6] hover:text-[#E5E5E7] uppercase tracking-wider transition-colors">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
