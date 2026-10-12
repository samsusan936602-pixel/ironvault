import { db } from '@/lib/payments/store';
import { json, validSignature } from '@/lib/payments/service';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return json({ error: 'Invalid signature.' }, 401);
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) { const { value, done } = await reader.read(); if (done) break; size += value.length; if (size > 65536) { await reader.cancel(); return json({ error: 'Payload too large.' }, 413); } chunks.push(value); }
  const raw = Buffer.concat(chunks);
  if (!validSignature(raw, request.headers.get('x-anet-signature'))) return json({ error: 'Invalid signature.' }, 401);
  try {
    const event = JSON.parse(raw.toString('utf8'));
    if (typeof event.notificationId !== 'string' || !/^[a-z0-9-]{1,100}$/i.test(event.notificationId) || typeof event.eventType !== 'string') return json({ error: 'Invalid event.' }, 400);
    // Only a known, inactive diagnostic subscription may bypass transaction lookup.
    // It has already passed the same raw-body signature validation as real payments.
    const probeId = await readFile(join(process.env.PAYMENT_DATA_DIR!, 'webhook-probe-id'), 'utf8').catch(() => '');
    if (probeId && event.webhookId === probeId.trim()) return json({ received: true, diagnostic: true });
    const supported = ['net.authorize.payment.authcapture.created', 'net.authorize.payment.void.created', 'net.authorize.payment.refund.created', 'net.authorize.payment.fraud.held', 'net.authorize.payment.fraud.approved', 'net.authorize.payment.fraud.declined'];
    if (!supported.includes(event.eventType)) return json({ received: true });
    const transactionId = String(event.payload?.id ?? '');
    if (!/^[1-9]\d{0,29}$/.test(transactionId)) return json({ error: 'Invalid event.' }, 400);
    db().prepare('INSERT OR IGNORE INTO events(id, received, eventType, transactionId) VALUES (?, ?, ?, ?)').run(event.notificationId, Date.now(), event.eventType, transactionId);
    const existing = db().prepare('SELECT processed FROM events WHERE id=?').get(event.notificationId) as { processed: number };
    if (existing.processed) return json({ received: true });
    // SQLite synchronous=FULL commits before acknowledging delivery. The persistent
    // worker performs transaction verification and retries across restarts/outages.
    return json({ received: true, queued: true });
  } catch { return json({ error: 'Verification temporarily unavailable.' }, 503); }
}
