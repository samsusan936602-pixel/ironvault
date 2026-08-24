"use client";

import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/Button";

type SessionResult = { status: string | null; paymentStatus: string | null };

function CheckoutComplete() {
  const searchParams = useSearchParams();
  const clearCart = useCartStore((state) => state.clearCart);
  const [result, setResult] = useState<SessionResult | null>(null);
  const sessionId = searchParams.get("session_id");
  const [error, setError] = useState<string | null>(() => sessionId ? null : "No checkout session was provided.");

  useEffect(() => {
    if (!sessionId) {
      return;
    }
    const checkoutSessionId = sessionId;

    async function getResult() {
      try {
        const response = await fetch(`/api/stripe/checkout-session/${encodeURIComponent(checkoutSessionId)}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to confirm your checkout.");
        setResult(payload);
        if (payload.paymentStatus === "paid") clearCart();
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Unable to confirm your checkout.");
      }
    }

    void getResult();
  }, [clearCart, sessionId]);

  if (error) {
    return <CheckoutMessage icon={<XCircle size={48} className="text-[#D32F2F]" />} title="CHECKOUT NOT CONFIRMED" message={error} action="Return to Checkout" href="/checkout" />;
  }
  if (!result) {
    return <CheckoutMessage icon={<Clock3 size={48} className="text-[#FFC107]" />} title="CONFIRMING PAYMENT" message="We are confirming your payment securely with Stripe." />;
  }
  if (result.paymentStatus === "paid") {
    return <CheckoutMessage icon={<CheckCircle2 size={52} className="text-[#4CAF50]" />} title="ORDER CONFIRMED" message="Your payment was successful. We will send order updates to the email you entered at checkout." action="Continue Shopping" href="/" />;
  }
  return <CheckoutMessage icon={<Clock3 size={48} className="text-[#FFC107]" />} title="PAYMENT PROCESSING" message="Your payment is still processing. We will email you when it is confirmed." action="Return Home" href="/" />;
}

function CheckoutMessage({ icon, title, message, action, href }: { icon: React.ReactNode; title: string; message: string; action?: string; href?: string }) {
  return <div className="min-h-[60vh] flex items-center justify-center px-4"><div className="text-center max-w-md">{icon}<h1 className="font-display text-4xl text-[#E5E5E7] mt-6 mb-4">{title}</h1><p className="text-[#A1A1A6] mb-8">{message}</p>{action && href && <Button href={href} size="lg" className="glow-cta">{action}</Button>}</div></div>;
}

export default function CheckoutCompletePage() {
  return <Suspense fallback={<div className="min-h-[60vh]" />}><CheckoutComplete /></Suspense>;
}
