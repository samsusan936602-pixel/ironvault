import { normalizeCheckoutItems, getShippingRates, toCents } from '@/lib/checkout';
import { validateAddress } from '@/lib/payments/model';
import { createOrder } from '@/lib/payments/store';
import { bodyJson, json, sameOrigin, publicOrder } from '@/lib/payments/service';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'Invalid request origin.' }, 403);
  if (process.env.PAYMENTS_ENABLED !== 'true') return json({ error: 'Payment service is temporarily unavailable.' }, 503);
  try {
    const body = await bodyJson(request);
    const items = normalizeCheckoutItems(body.items);
    const billing = validateAddress(body.billing, false);
    const delivery = validateAddress(body.delivery, true);
    if (typeof body.email !== 'string' || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return json({ error: 'Enter a valid email address.' }, 400);
    const subtotal = items.reduce((sum, item) => sum + toCents(item.price) * item.quantity, 0);
    if (!Number.isInteger(body.shippingMethod) || Number(body.shippingMethod) < 0 || Number(body.shippingMethod) > 2) return json({ error: 'Select a shipping method.' }, 400);
    const shipping = getShippingRates(subtotal / 100)[Number(body.shippingMethod)].amount;
    const { order, accessToken } = createOrder({ items, billing, delivery, email: body.email.trim(), subtotal, shipping, tax: 0, total: subtotal + shipping });
    return json({ order: publicOrder(order), accessToken });
  } catch (error) {
    // Only bounded validation messages are customer-facing; infrastructure errors stay generic.
    const message = error instanceof Error ? error.message : '';
    const allowed = /^(Enter |Check your address:|Use a |Shipping is available|Your cart |Invalid cart item|One or more |The requested quantity)/;
    return json({ error: allowed.test(message) ? message : 'Unable to prepare your order. Please try again.' }, 400);
  }
}
