import { charge } from '@/lib/payments/gateway';
import { cartIdentity } from '@/lib/payments/cart';
import { claimPayment, readOrder, updateOrder } from '@/lib/payments/store';
import { bodyJson, eventLog, json, ownedOrder, publicOrder, reconcile, sameOrigin } from '@/lib/payments/service';
export const runtime = 'nodejs';
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return json({ error: 'Invalid request origin.' }, 403);
  if (process.env.PAYMENTS_ENABLED !== 'true') return json({ error: 'Payment service is temporarily unavailable.' }, 503);
  try {
    const order = ownedOrder(request, (await params).id);
    if (!order) return json({ error: 'Order not found.' }, 404);
    if (order.state !== 'created') return json({ order: publicOrder(order) });
    if (request.headers.get('x-cart-identity') !== encodeURIComponent(cartIdentity(order.items))) return json({ error: 'Your cart changed. Review your order again.', code: 'CART_CHANGED' }, 409);
    if (Date.now() - order.created > 15 * 60 * 1000) return json({ error: 'This checkout expired. Start a new checkout.' }, 409);
    const body = await bodyJson(request);
    // Explicit allowlist: never accept PAN, expiry or CVV at this endpoint.
    if (Object.keys(body).some(key => !['dataDescriptor', 'dataValue'].includes(key)) || body.dataDescriptor !== 'COMMON.ACCEPT.INAPP.PAYMENT' || typeof body.dataValue !== 'string' || body.dataValue.length < 20 || body.dataValue.length > 8192) return json({ error: 'Payment details could not be verified.' }, 400);
    if (!claimPayment(order)) return json({ order: publicOrder(readOrder(order.id)!) });
    try {
      const result = await charge(order, { dataDescriptor: body.dataDescriptor, dataValue: body.dataValue });
      const transaction = result.transactionResponse;
      const current = updateOrder(order.id, current => {
      if (transaction?.transId && current.transactionId && transaction.transId !== current.transactionId) throw new Error('Transaction mismatch.');
      if (transaction?.transId && /^[1-9]\d{0,29}$/.test(transaction.transId)) current.transactionId = transaction.transId;
      current.responseCode = transaction?.responseCode;
      // A webhook may already have confirmed this transaction; do not overwrite it.
      if (current.state === 'pending') {
        current.state = transaction?.responseCode === '2' ? 'declined' : transaction?.responseCode === '3' && !current.transactionId ? 'failed' : transaction?.responseCode === '4' ? 'review' : result.messages?.resultCode === 'Error' && !current.transactionId ? 'failed' : 'pending';
      }
      });
      if (current.transactionId) { try { await reconcile(current); } catch { /* Retain pending for eventual webhook confirmation. */ } }
      const final = readOrder(order.id)!;
      await eventLog(final, 'payment.response');
      return json({ order: publicOrder(final) });
    } catch {
      // A network error may occur after capture: never reissue this charge.
      return json({ order: publicOrder(readOrder(order.id)!) }, 202);
    }
  } catch { return json({ error: 'Unable to submit payment. Please check your order status.' }, 400); }
}
