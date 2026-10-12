import 'server-only';
import { appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { timingSafeEqual, createHmac } from 'node:crypto';
import { NextResponse } from 'next/server';
import { accessHash, db, readOrder, updateOrder, type Order } from './store';
import { details } from './gateway';
import { paymentMessage, verifiedState, nextVerifiedState } from './model';
import { cartIdentity } from './cart';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return !!origin && ['https://veltisnova.com', 'https://www.veltisnova.com', 'https://scan.veltisnova.com', ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:3000'] : [])].includes(origin);
}
export async function bodyJson(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Error('Invalid request.');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Invalid request.');
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > 32768) { await reader.cancel(); throw new Error('Request too large.'); } chunks.push(value); }
  const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!body || Array.isArray(body) || typeof body !== 'object') throw new Error('Invalid request.');
  return body as Record<string, unknown>;
}
export function ownedOrder(request: Request, id: string) {
  const token = request.headers.get('x-order-access') ?? '';
  const order = readOrder(id);
  if (!order || !/^[a-f0-9]{64}$/.test(token) || !timingSafeEqual(Buffer.from(order.accessHash, 'hex'), Buffer.from(accessHash(token), 'hex'))) return null;
  return order;
}
export const publicOrder = (order: Order) => ({ id: order.id, revision:order.revision??0, updated:order.updated, lastChecked:order.lastChecked??null, state: order.state, message: paymentMessage(order.state), subtotal: order.subtotal, shipping: order.shipping, tax: order.tax, total: order.total, cartIdentity: cartIdentity(order.items), items: order.items.map(({productId, name, quantity, price, variant}) => ({productId, name, quantity, price, variant})) });
export async function reconcile(order: Order) {
  if (!order.transactionId) return order;
  const transaction = await details(order.transactionId);
  if (String(transaction.transId) !== order.transactionId) throw new Error('Unable to match transaction.');
  if (['settlementError','generalError','couldNotVoid'].includes(transaction.transactionStatus??'')) throw new Error('Payment verification unresolved.');
  const state = verifiedState(transaction.transactionStatus ?? '', transaction.order?.invoiceNumber ?? '', String(transaction.authAmount ?? transaction.settleAmount ?? ''), order.id, order.total);
  if (!state) throw new Error('Unable to match payment.');
  // Re-read after network I/O so a delayed poll cannot reverse a processed refund/void.
  const current = updateOrder(order.id, value => {
    if (value.transactionId !== order.transactionId) throw new Error('Unable to match transaction.');
    value.state = nextVerifiedState(value.state,state);
    if (value.state === state) value.providerStatus = transaction.transactionStatus;
    value.lastChecked = Date.now();
  });
  // Notification outages must never change the financial result.
  await notify(current).catch(() => undefined);
  return current;
}
export async function eventLog(order: Order, eventType: string) {
  const path = process.env.PAYMENT_EVENT_LOG_PATH ?? join(process.env.PAYMENT_DATA_DIR!, 'payment-events.ndjson');
  await appendFile(path, JSON.stringify({ received: new Date().toISOString(), eventType, transactionId: order.transactionId ?? null, reference: order.id, responseCode: order.responseCode ?? null, amount: order.total, currency: 'USD', status: order.state }) + '\n', { mode: 0o600 });
}
export async function notify(order: Order) {
  if (!['captured', 'settled', 'review', 'refunded', 'voided'].includes(order.state)) return;
  const key = process.env.BREVO_API_KEY; const email = process.env.ORDER_NOTIFICATION_EMAIL;
  if (!key || !email) return;
  const kind = order.state === 'settled' ? 'captured' : order.state;
  const id = `${order.id}:${kind}`;
  db().prepare('INSERT OR IGNORE INTO notices(id) VALUES (?)').run(id);
  const notice = db().prepare('SELECT sent FROM notices WHERE id=?').get(id) as { sent: number };
  if (notice.sent) return;
  const response = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'content-type': 'application/json' }, signal: AbortSignal.timeout(5000), body: JSON.stringify({
    sender: { email: process.env.ORDER_NOTIFICATION_FROM_EMAIL || 'support@veltisnova.com', name: 'VELTIS NOVA' }, to: [{ email }], subject: `Order ${order.id}: ${kind}`,
    textContent: `Order: ${order.id}\nStatus: ${kind}\nAmount: USD ${(order.total / 100).toFixed(2)}\nCustomer: ${order.email}\nItems:\n${order.items.map(item => `${item.sku} ${item.name} ${item.variant?.value ?? ''} x ${item.quantity}`).join('\n')}\nShip to:\n${Object.values(order.delivery).join('\n')}`,
  }) }).catch(() => null);
  if (response?.ok) db().prepare('UPDATE notices SET sent=1 WHERE id=?').run(id);
}
export function validSignature(raw: Buffer, signature: string | null) {
  const secret = process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY;
  if (!secret || !/^[a-f0-9]{128}$/i.test(secret) || !signature || !/^sha512=[a-f0-9]{128}$/i.test(signature)) return false;
  const supplied = Buffer.from(signature.slice(7), 'hex');
  const encoding = process.env.AUTHORIZENET_WEBHOOK_KEY_ENCODING === 'utf8' ? 'utf8' : 'hex';
  const digest = createHmac('sha512', Buffer.from(secret, encoding)).update(raw).digest();
  const valid = timingSafeEqual(digest, supplied);
  if (!valid) {
    // Compatibility diagnostic contains no payload, key or signature material.
    const alternate = createHmac('sha512', Buffer.from(secret, encoding === 'hex' ? 'utf8' : 'hex')).update(raw).digest();
    console.warn(JSON.stringify({ event: 'webhook-signature-mismatch', configuredEncoding: encoding, alternateEncodingMatches: timingSafeEqual(alternate, supplied) }));
  }
  return valid;
}
