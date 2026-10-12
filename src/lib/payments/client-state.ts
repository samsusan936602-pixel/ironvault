import type { State } from './model';

export type Snapshot = { id: string; state: State; revision: number; updated: number; cartIdentity: string };
export function acceptSnapshot<T extends Snapshot>(current: T | null, incoming: T, expectedId: string): T | null {
  if (!incoming || incoming.id !== expectedId || !Number.isSafeInteger(incoming.revision) || incoming.revision < 0) return null;
  if (current?.id === expectedId && (incoming.revision < current.revision || (incoming.revision === current.revision && incoming.state !== current.state))) return null;
  return incoming;
}
export function canPrepareCheckout(recoveryComplete: boolean, saved: { id: string } | null): boolean {
  return recoveryComplete && !saved;
}
export function paymentIsUnresolved(order: { state: State }, submitted: boolean): boolean {
  return (submitted && order.state === 'created') || ['pending', 'review', 'authorized'].includes(order.state);
}
export function acknowledgePaidCart(order: Snapshot, currentIdentity: string, storage: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  if (!['captured', 'settled'].includes(order.state)) return false;
  try {
    const key = `store-checkout-consumed-${order.id}`;
    if (storage.getItem(key)) return false;
    // Acknowledge even when the cart differs: later purchases must never be consumed
    // by a previous order's repeated webhook/status updates or a remounted checkout.
    storage.setItem(key, '1');
    return currentIdentity === order.cartIdentity;
  } catch {
    // Without a durable acknowledgement preserving the cart is the safe fallback.
    return false;
  }
}
