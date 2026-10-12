"use client";
import Script from 'next/script';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { getShippingRates } from '@/lib/checkout';
import { cartIdentity } from '@/lib/payments/cart';
import { acceptSnapshot, acknowledgePaidCart, canPrepareCheckout, paymentIsUnresolved } from '@/lib/payments/client-state';
import type { State } from '@/lib/payments/model';
import { formatPrice } from '@/lib/utils';

type OrderView = { id: string; state: State; revision: number; updated: number; lastChecked: number | null; message: string; subtotal: number; shipping: number; tax: number; total: number; cartIdentity: string; items: { productId: string; name: string; quantity: number; price: number; variant?: { name: string; value: string } }[] };
type Saved = { id: string; token: string; submitted?: boolean };
type TokenReply = { messages: { resultCode: string }; opaqueData?: { dataDescriptor: string; dataValue: string } };
declare global { interface Window { Accept?: { dispatchData: (data: unknown, callback: (response: TokenReply) => void) => void } } }
const storageKey = 'store-checkout-order';
class CheckoutFeedbackError extends Error {}
const fieldClass = 'input-industrial w-full rounded-sm px-3 py-3 text-sm';
function AddressFields({ prefix, title }: { prefix: string; title: string }) {
  return <fieldset className="grid sm:grid-cols-2 gap-4"><legend className="font-display text-2xl mb-4">{title}</legend>{[
    ['firstName', 'First name', 'given-name'], ['lastName', 'Last name', 'family-name'], ['address', 'Street address', 'street-address'], ['city', 'City', 'address-level2'], ['state', 'State / province (U.S.: two letters)', 'address-level1'], ['zip', 'ZIP / postal code', 'postal-code'], ['country', 'Country code (US for United States)', 'country'],
  ].map(([field, label, complete]) => <label key={field} className="text-sm text-[#C7C7CC]">{label}<input className={fieldClass} name={`${prefix}-${field}`} required maxLength={field === 'address' ? 60 : field === 'country' ? 2 : 50} defaultValue={field === 'country' ? 'US' : undefined} autoComplete={`${prefix === 'delivery' ? 'shipping' : 'billing'} ${complete}`} /></label>)}</fieldset>;
}
export default function CheckoutPage() {
  const { items, getSubtotal } = useCartStore();
  const [config, setConfig] = useState<{ apiLoginID: string; clientKey: string } | null>(null);
  const [ready, setReady] = useState(false), [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const requestEpoch = useRef(0);
  const pollAbort = useRef<AbortController | null>(null);
  const orderRef = useRef<OrderView | null>(null);
  const savedRef = useRef<Saved | null>(null);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);
  const [order, setOrder] = useState<OrderView | null>(null), [saved, setSaved] = useState<Saved | null>(null);
  const [sameBilling, setSameBilling] = useState(true), [error, setError] = useState(''), [modal, setModal] = useState(false);
  const [recoveryComplete, setRecoveryComplete] = useState(false), [cartReady, setCartReady] = useState(false);
  const [statusNotice, setStatusNotice] = useState(''), [refresh, setRefresh] = useState(0);
  const [dialogFeedback, setDialogFeedback] = useState<string | null>(null);
  const card = useRef<HTMLInputElement>(null), month = useRef<HTMLInputElement>(null), year = useRef<HTMLInputElement>(null), cvv = useRef<HTMLInputElement>(null);
  const cleanCard = () => { for (const ref of [card, month, year, cvv]) if (ref.current) ref.current.value = ''; };
  const remember = useCallback((access: Saved) => {
    // Persist the submission guard before any charge request, so reloads cannot
    // turn an ambiguous response into an invitation to pay a second order.
    sessionStorage.setItem(storageKey, JSON.stringify(access));
    savedRef.current = access;
    setSaved(access);
  }, []);
  const applyOrder = useCallback((incoming: OrderView, expectedId: string, epoch: number, verificationUnavailable = false) => {
    if (!mountedRef.current || requestEpoch.current !== epoch || savedRef.current?.id !== expectedId) return false;
    const next = acceptSnapshot(orderRef.current, incoming, expectedId);
    if (!next) return false;
    orderRef.current = next;
    setOrder(next);
    setRecoveryComplete(true);
    setStatusNotice(verificationUnavailable ? 'We could not refresh the payment confirmation. The last confirmed status is shown below. Please do not submit another payment while verification is unavailable.' : '');
    return true;
  }, []);
  useEffect(() => {
    let active = true;
    fetch('/api/payments/config', { cache: 'no-store', signal: AbortSignal.timeout(20000) }).then(async response => { if (!response.ok) throw new Error(); const result = await response.json(); if (active) setConfig(result); }).catch(() => { if (active) setError('Payment service is temporarily unavailable. Please try again later.'); });
    // An unresolved saved order must be restored before another order can begin.
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const value = sessionStorage.getItem(storageKey);
        if (!value) { setRecoveryComplete(true); return; }
        const result = JSON.parse(value);
        if (!/^VN[a-f0-9]{16}$/.test(result.id) || !/^[a-f0-9]{64}$/.test(result.token)) throw new Error();
        const access = { id: result.id, token: result.token, submitted: result.submitted === true };
        savedRef.current = access;
        setSaved(access);
      } catch {
        setStatusNotice('Your previous checkout could not be recovered. Please contact support before starting another payment.');
      }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const unsubscribe = useCartStore.persist.onFinishHydration(() => setCartReady(true));
    if (useCartStore.persist.hasHydrated()) queueMicrotask(() => { if (mountedRef.current) setCartReady(true); });
    return unsubscribe;
  }, []);
  useEffect(() => {
    if (!order || !cartReady) return;
    try {
      const cart = useCartStore.getState();
      if (acknowledgePaidCart(order, cartIdentity(cart.items), sessionStorage)) cart.clearCart();
    } catch { /* Preserving a cart is safer than clearing it without an acknowledgement. */ }
  }, [order, cartReady]);
  useEffect(() => {
    if (!saved) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController | null = null;
    const check = async () => {
      if (!active) return;
      if (busyRef.current) { timer = setTimeout(check, 1000); return; }
      const epoch = requestEpoch.current;
      controller = new AbortController();
      pollAbort.current = controller;
      const timeout = setTimeout(() => controller?.abort(), 15000);
      try {
        const response = await fetch(`/api/payments/orders/${saved.id}`, { headers: { 'x-order-access': saved.token }, cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error();
        const payload = await response.json();
        if (active && requestEpoch.current === epoch && !applyOrder(payload.order, saved.id, epoch, payload.verificationUnavailable === true)) throw new Error();
      } catch {
        if (active && requestEpoch.current === epoch) setStatusNotice('Payment status is temporarily unavailable. We will keep checking. Please do not submit another payment; contact support with your order reference if this continues.');
      } finally {
        clearTimeout(timeout);
        if (pollAbort.current === controller) pollAbort.current = null;
        if (active) timer = setTimeout(check, 12000);
      }
    };
    void check();
    return () => { active = false; clearTimeout(timer); controller?.abort(); };
  }, [saved, refresh, applyOrder]);
  async function prepare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busyRef.current || !canPrepareCheckout(recoveryComplete, savedRef.current) || !cartReady) return;
    busyRef.current = true; setBusy(true); setError('');
    try {
      const form = new FormData(event.currentTarget);
      const address = (prefix: string) => Object.fromEntries(['firstName', 'lastName', 'address', 'city', 'state', 'zip', 'country'].map(key => [key, form.get(`${prefix}-${key}`)]));
      const delivery = address('delivery');
      const response = await fetch('/api/payments/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(25000), body: JSON.stringify({ items: items.map(item => ({ productId: item.productId, quantity: item.quantity, variant: item.variant })), email: form.get('email'), delivery, billing: sameBilling ? delivery : address('billing'), shippingMethod: Number(form.get('shippingMethod')) }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || 'Unable to prepare your order.');
      const access = { id: payload.order.id, token: payload.accessToken };
      if (!mountedRef.current) return;
      try { remember(access); } catch { throw new Error('Please enable browser session storage and try again. No payment has been submitted.'); }
      applyOrder(payload.order, access.id, requestEpoch.current);
    } catch (failure) { if (mountedRef.current) setError(failure instanceof Error && !['AbortError', 'TimeoutError', 'TypeError'].includes(failure.name) ? failure.message : 'Unable to prepare your order. Please try again.'); }
    finally { busyRef.current = false; setBusy(false); }
  }
  const submittedUnknown = !!saved?.submitted && order?.state === 'created';
  const paymentMessage = submittedUnknown ? 'Your payment is being verified. Please do not submit another payment.' : order?.message;
  const changedCart = order?.state === 'created' && order.cartIdentity !== cartIdentity(items);
  async function pay(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busyRef.current || !order || !saved || !config || !window.Accept || order.state !== 'created' || saved.submitted || changedCart || statusNotice) return;
    busyRef.current = true; setBusy(true); setError('');
    setDialogFeedback('Verifying your payment details…'); setModal(true);
    requestEpoch.current++;
    pollAbort.current?.abort();
    const epoch = requestEpoch.current;
    let submitted = false;
    try {
      const reply = await new Promise<TokenReply>((resolve, reject) => {
        const timer = setTimeout(() => reject(new CheckoutFeedbackError('Payment details could not be verified. Please try again.')), 20000);
        window.Accept!.dispatchData({ authData: config, cardData: { cardNumber: card.current!.value.replace(/\s/g, ''), month: month.current!.value, year: year.current!.value, cardCode: cvv.current!.value } }, result => { clearTimeout(timer); resolve(result); });
      });
      cleanCard();
      if (!mountedRef.current) return;
      if (reply.messages.resultCode !== 'Ok' || !reply.opaqueData) throw new CheckoutFeedbackError('Check your card number, expiry date and security code, then try again.');
      try { remember({ ...saved, submitted: true }); } catch { throw new CheckoutFeedbackError('Please enable browser session storage before paying.'); }
      setDialogFeedback(null);
      submitted = true;
      const response = await fetch(`/api/payments/orders/${saved.id}/pay`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-order-access': saved.token, 'x-cart-identity': encodeURIComponent(cartIdentity(useCartStore.getState().items)) }, signal: AbortSignal.timeout(35000), body: JSON.stringify(reply.opaqueData) });
      const payload = await response.json();
      if (!mountedRef.current || requestEpoch.current !== epoch) return;
      if (response.status === 409) {
        remember({ ...saved, submitted: false }); submitted = false;
        throw new CheckoutFeedbackError(payload.code === 'CART_CHANGED' ? 'Your cart changed. Choose Edit order details to review it again.' : 'This checkout expired. Choose Edit order details to start again.');
      }
      if (!response.ok || !payload.order) throw new Error();
      if (!applyOrder(payload.order, saved.id, epoch, payload.verificationUnavailable === true)) throw new Error();
    } catch (failure) {
      cleanCard();
      if (mountedRef.current) {
        if (submitted) { setDialogFeedback(null); setStatusNotice('We are checking your payment status. Please do not submit again. Contact support with your order reference if this persists.'); }
        else {
          const message = failure instanceof CheckoutFeedbackError ? failure.message : 'Payment details could not be verified. Please try again.';
          setError(message); setDialogFeedback(`${message} No payment has been submitted.`);
        }
      }
    } finally { busyRef.current = false; if (mountedRef.current) { setBusy(false); setRefresh(value => value + 1); } }
  }
  function reset() {
    if (busyRef.current || statusNotice || !recoveryComplete || (order && paymentIsUnresolved(order, saved?.submitted === true))) return;
    try { sessionStorage.removeItem(storageKey); } catch { setError('Please enable browser session storage before starting another order.'); return; }
    requestEpoch.current++; pollAbort.current?.abort(); savedRef.current = null; orderRef.current = null;
    setSaved(null); setOrder(null); setError(''); setStatusNotice(''); setModal(false); setDialogFeedback(null); cleanCard();
  }
  if (!items.length && !order && !saved && recoveryComplete && cartReady) return <div className="p-16 text-center"><h1 className="font-display text-4xl mb-6">Your cart is empty</h1><Link href="/shop/rider-essentials" className="text-[#FF6B1A]">Browse Products</Link></div>;
  return <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 w-full">
    <Script src="https://js.authorize.net/v1/Accept.js" strategy="afterInteractive" onReady={() => setReady(true)} onError={() => setError('Secure payment could not load. Please refresh the page.')} />
    <h1 className="font-display text-5xl mb-3">Secure payment</h1><p className="text-[#A1A1A6] mb-8">Your payment details are encrypted and processed securely.</p>
    <div className="grid lg:grid-cols-3 gap-8"><section className="lg:col-span-2 space-y-6">
      {error && <p role="alert" className="p-4 border border-red-500 text-red-200">{error}</p>}
      {statusNotice && <div role="status" className="p-4 border border-amber-500 text-amber-100"><p>{statusNotice}</p>{saved && <button type="button" disabled={busy} onClick={() => setRefresh(value => value + 1)} className="underline mt-3">Check status again</button>}</div>}
      {!order && (!canPrepareCheckout(recoveryComplete, saved) || !cartReady) ? <div role="status" className="card-industrial p-6 space-y-4"><p>{statusNotice ? 'Checkout recovery needs attention.' : saved ? 'Restoring your previous order and checking its payment status…' : 'Loading your checkout…'}</p>{saved && <p>Order reference: <strong>{saved.id}</strong></p>}<p className="text-sm">Questions? Contact <a href="mailto:support@veltisnova.com" className="underline">support@veltisnova.com</a> before starting another payment.</p></div> : !order ? <form onSubmit={prepare} className="card-industrial p-6 space-y-6">
        <label className="block">Email<input type="email" name="email" required maxLength={254} autoComplete="email" className={fieldClass} /></label>
        <AddressFields prefix="delivery" title="U.S. shipping address" />
        <label className="flex gap-3"><input type="checkbox" checked={sameBilling} onChange={event => setSameBilling(event.target.checked)} /> Billing address is the same as shipping</label>
        {!sameBilling && <AddressFields prefix="billing" title="Billing address" />}
        <fieldset><legend className="font-display text-2xl mb-4">Shipping method</legend>{getShippingRates(getSubtotal()).map((rate, index) => <label key={index} className="flex gap-3 py-3"><input type="radio" name="shippingMethod" value={index} defaultChecked={index === 0} />{rate.name} ({rate.description}) — {formatPrice(rate.amount / 100)}</label>)}</fieldset>
        <button disabled={busy || !config || !ready || !items.length || !canPrepareCheckout(recoveryComplete, saved)} className="btn-industrial bg-[#FF6B1A] text-white p-4 w-full disabled:opacity-50">{busy ? 'Preparing your order…' : 'Review order'}</button>
      </form> : <div className="card-industrial p-6 space-y-5"><p>Order reference: <strong>{order.id}</strong></p>
        {changedCart && <p role="alert" className="text-amber-200">Your cart changed. Choose Edit order details to review it before paying.</p>}
        {order.state === 'created' && !submittedUnknown ? <form onSubmit={pay} className="space-y-5" autoComplete="off">
          <label className="block">Card number<input ref={card} aria-label="Card number" inputMode="numeric" autoComplete="cc-number" required minLength={12} maxLength={23} className={fieldClass} /></label>
          <div className="grid grid-cols-3 gap-4"><label>Month<input ref={month} aria-label="Expiry month" inputMode="numeric" autoComplete="cc-exp-month" required pattern="(0?[1-9]|1[0-2])" maxLength={2} placeholder="MM" className={fieldClass} /></label><label>Year<input ref={year} aria-label="Expiry year" inputMode="numeric" autoComplete="cc-exp-year" required pattern="[0-9]{4}" maxLength={4} placeholder="YYYY" className={fieldClass} /></label><label>Security code<input ref={cvv} aria-label="Security code" type="password" inputMode="numeric" autoComplete="cc-csc" required pattern="[0-9]{3,4}" maxLength={4} className={fieldClass} /></label></div>
          <button disabled={busy || !config || !ready || changedCart || !!statusNotice} className="btn-industrial bg-[#FF6B1A] text-white p-4 w-full disabled:opacity-50">{busy ? 'Processing…' : `Pay ${formatPrice(order.total / 100)} USD`}</button>
          <button type="button" onClick={reset} disabled={busy || !!statusNotice} className="text-[#A1A1A6] underline">Edit order details</button>
        </form> : <div role="status">{statusNotice && <p className="text-sm text-amber-100 mb-2">Last confirmed status</p>}<p className="text-lg">{paymentMessage}</p>{order.lastChecked && <p className="text-sm text-[#A1A1A6] mt-3">Last payment verification: <time dateTime={new Date(order.lastChecked).toISOString()}>{new Date(order.lastChecked).toLocaleString()}</time></p>}<button onClick={() => { setDialogFeedback(null); setModal(true); }} className="underline mt-4">View payment status</button>{['failed', 'declined'].includes(order.state) && <button onClick={reset} disabled={busy || !!statusNotice} className="block mt-4 text-[#FF6B1A] disabled:opacity-50">Start a new payment attempt</button>}{['captured', 'settled', 'voided', 'refunded'].includes(order.state) && <button onClick={reset} disabled={busy || !!statusNotice} className="block mt-4 text-[#FF6B1A] disabled:opacity-50">Start another order</button>}<p className="mt-4 text-sm">Questions? Contact <a href="mailto:support@veltisnova.com" className="underline">support@veltisnova.com</a> with your order reference.</p></div>}
      </div>}
    </section><aside className="card-industrial p-6 h-fit"><h2 className="font-display text-2xl mb-5">ORDER SUMMARY</h2>{(order?.items ?? items).map(item => <div key={`${item.productId}-${item.variant?.value}`} className="flex justify-between gap-3 mb-3 text-sm"><span>{item.name} {item.variant?.value} × {item.quantity}</span><span>{formatPrice(item.price * item.quantity)}</span></div>)}<hr className="border-[#333] my-5" /><p className="flex justify-between">Subtotal <span>{formatPrice(order ? order.subtotal / 100 : getSubtotal())}</span></p><p className="flex justify-between mt-3">Shipping <span>{order ? formatPrice(order.shipping / 100) : 'Select a method'}</span></p><p className="flex justify-between mt-3">Tax <span>$0.00</span></p>{order && <p className="flex justify-between text-xl mt-5">Total <span>{formatPrice(order.total / 100)} USD</span></p>}<Link href="/cart" className="block underline mt-6 text-sm">Return to Cart</Link></aside></div>
    {modal && order && <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-6"><section role="dialog" aria-modal="true" aria-labelledby="payment-status-title" className="bg-[#1A1A1D] border border-[#444] p-8 rounded max-w-lg w-full"><h2 id="payment-status-title" className="font-display text-3xl mb-4">Payment status</h2>{statusNotice && !dialogFeedback && <p className="text-amber-100 mb-4">{statusNotice}</p>}<p aria-live="polite">{dialogFeedback ?? paymentMessage}</p>{order.lastChecked && !dialogFeedback && <p className="text-sm text-[#A1A1A6] mt-3">Last payment verification: <time dateTime={new Date(order.lastChecked).toISOString()}>{new Date(order.lastChecked).toLocaleString()}</time></p>}<p className="text-sm text-[#A1A1A6] mt-4">Reference: {order.id}</p><button autoFocus onClick={() => setModal(false)} className="bg-[#FF6B1A] text-white px-6 py-3 mt-6">Close</button></section></div>}
  </div>;
}
