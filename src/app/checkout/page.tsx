"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { loadStripe, type StripeEmbeddedCheckout } from "@stripe/stripe-js";
import { AlertCircle, Lock, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

type CheckoutItem = {
  productId: string;
  quantity: number;
  variant?: { name: string; value: string };
};

function EmbeddedCheckout({ items, onError }: { items: CheckoutItem[]; onError: (message: string) => void }) {
  const itemsKey = useMemo(() => JSON.stringify(items), [items]);

  useEffect(() => {
    let active = true;
    let embeddedCheckout: StripeEmbeddedCheckout | undefined;

    async function mountCheckout() {
      try {
        if (!stripePromise) throw new Error("Checkout is not configured yet. Please contact support.");
        const stripe = await stripePromise;
        if (!stripe) throw new Error("Stripe Checkout could not be loaded.");

        embeddedCheckout = await stripe.createEmbeddedCheckoutPage({
          fetchClientSecret: async () => {
            const response = await fetch("/api/stripe/checkout-session", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ items }),
            });
            const payload = await response.json();
            if (!response.ok || typeof payload.clientSecret !== "string") {
              throw new Error(payload.error || "Unable to start secure checkout.");
            }
            return payload.clientSecret;
          },
        });

        if (!active) {
          embeddedCheckout.destroy();
          return;
        }
        embeddedCheckout.mount("#stripe-embedded-checkout");
      } catch (error) {
        if (active) onError(error instanceof Error ? error.message : "Unable to start secure checkout.");
      }
    }

    void mountCheckout();
    return () => {
      active = false;
      embeddedCheckout?.destroy();
    };
  }, [items, itemsKey, onError]);

  return <div id="stripe-embedded-checkout" className="min-h-[700px]" />;
}

export default function CheckoutPage() {
  const { items, getSubtotal } = useCartStore();
  const [error, setError] = useState<string | null>(null);
  const subtotal = getSubtotal();
  const checkoutItems = useMemo<CheckoutItem[]>(() => items.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    variant: item.variant,
  })), [items]);

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <ShoppingBag size={64} className="text-[#2C2C2E] mx-auto mb-6" />
          <h1 className="font-display text-4xl text-[#E5E5E7] mb-4">Your cart is empty</h1>
          <p className="text-[#A1A1A6] mb-8">Add some road-ready gear before checking out.</p>
          <Button href="/shop/rider-essentials" size="lg" className="glow-cta">Browse Products</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
      <h1 className="font-display text-5xl mb-3"><span className="metal-text">SECURE CHECKOUT</span></h1>
      <p className="text-sm text-[#A1A1A6] mb-8">Enter your email, U.S. delivery address, and payment details securely in Stripe.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 min-w-0">
          {error ? (
            <div className="border border-[#D32F2F] bg-[#D32F2F]/10 p-5 rounded-sm text-sm text-[#E5E5E7] flex gap-3">
              <AlertCircle className="text-[#D32F2F] shrink-0" size={20} />
              <div><p className="font-medium mb-1">Checkout could not start</p><p className="text-[#A1A1A6]">{error}</p></div>
            </div>
          ) : <EmbeddedCheckout items={checkoutItems} onError={setError} />}
        </section>

        <aside className="lg:col-span-1">
          <div className="card-industrial p-6 rounded-sm sticky top-24">
            <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">ORDER SUMMARY</h2>
            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={`${item.productId}-${item.variant?.value ?? ""}`} className="flex gap-3">
                  <div className="relative shrink-0">
                    <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-sm" />
                    <span className="absolute -top-2 -right-2 bg-[#FF6B1A] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{item.quantity}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#E5E5E7] truncate">{item.name}</p>
                    {item.variant && <p className="text-xs text-[#8E8E93]">{item.variant.name}: {item.variant.value}</p>}
                    <p className="text-xs text-[#FF6B1A]">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="divider-metal mb-4" />
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between"><span className="text-[#A1A1A6]">Subtotal</span><span className="text-[#E5E5E7]">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-[#A1A1A6]">Shipping</span><span className="text-right text-[#E5E5E7]">Select in Stripe</span></div>
              <div className="flex justify-between gap-4"><span className="text-[#A1A1A6]">Tax</span><span className="text-right text-[#E5E5E7]">Calculated by Stripe</span></div>
            </div>
            <div className="divider-metal mb-4" />
            <p className="text-xs text-[#A1A1A6] leading-relaxed">Free standard U.S. shipping over {formatPrice(siteConfig.shipping.freeThreshold)}. Final tax and total appear in the Stripe checkout.</p>
            <div className="flex items-center justify-center gap-2 mt-5 text-xs text-[#8E8E93]"><Lock size={12} /> Payments processed securely by Stripe</div>
            <Link href="/cart" className="block text-center text-xs text-[#A1A1A6] hover:text-[#E5E5E7] uppercase tracking-wider transition-colors mt-5">Return to Cart</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
