import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptSnapshot, acknowledgePaidCart, canPrepareCheckout, paymentIsUnresolved } from './client-state';
import type { Snapshot } from './client-state';

const snapshot: Snapshot = { id: 'VN0123456789abcdef', state: 'captured', revision: 3, updated: 3000, cartIdentity: 'original-cart' };

test('a delayed created response cannot replace a captured payment', () => {
  assert.equal(acceptSnapshot(snapshot, { ...snapshot, state: 'created', revision: 0 }, snapshot.id), null);
  assert.equal(acceptSnapshot(snapshot, { ...snapshot, state: 'created' }, snapshot.id), null);
});

test('later refunds survive delayed capture responses and unrelated order snapshots', () => {
  const refunded: Snapshot = { ...snapshot, state: 'refunded', revision: 5 };
  assert.equal(acceptSnapshot(refunded, snapshot, snapshot.id), null);
  assert.equal(acceptSnapshot(refunded, { ...snapshot, id: 'VNffffffffffffffff', revision: 8 }, snapshot.id), null);
  assert.deepEqual(acceptSnapshot(snapshot, refunded, snapshot.id), refunded);
});

test('malformed revisions cannot silently bypass ordering checks', () => {
  assert.equal(acceptSnapshot(snapshot, { ...snapshot, revision: NaN }, snapshot.id), null);
  assert.equal(acceptSnapshot(snapshot, { ...snapshot, revision: -1 }, snapshot.id), null);
});

test('saved order recovery blocks preparation even when its lookup fails', () => {
  assert.equal(canPrepareCheckout(false, null), false);
  assert.equal(canPrepareCheckout(false, { id: snapshot.id }), false);
  assert.equal(canPrepareCheckout(true, { id: snapshot.id }), false);
  assert.equal(canPrepareCheckout(true, null), true);
});

test('an ambiguous submitted order remains unresolved across created snapshots', () => {
  assert.equal(paymentIsUnresolved({ state: 'created' }, true), true);
  for (const state of ['pending', 'review', 'authorized'] as const) assert.equal(paymentIsUnresolved({ state }, false), true);
  for (const state of ['created', 'declined', 'failed', 'captured', 'settled', 'voided', 'refunded'] as const) assert.equal(paymentIsUnresolved({ state }, false), false);
});

function memoryStorage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
}

test('matching paid cart is consumed once even after a component remount', () => {
  const storage = memoryStorage();
  assert.equal(acknowledgePaidCart(snapshot, 'original-cart', storage), true);
  assert.equal(acknowledgePaidCart({ ...snapshot, state: 'settled', revision: 4 }, 'original-cart', storage), false);
});

test('unrelated cart is preserved permanently when an old paid order is restored', () => {
  const storage = memoryStorage();
  assert.equal(acknowledgePaidCart(snapshot, 'new-cart', storage), false);
  assert.equal(acknowledgePaidCart(snapshot, 'original-cart', storage), false);
});

test('unconfirmed or unpersistable acknowledgements never clear a cart', () => {
  const storage = memoryStorage();
  assert.equal(acknowledgePaidCart({ ...snapshot, state: 'pending' }, 'original-cart', storage), false);
  assert.equal(acknowledgePaidCart(snapshot, 'original-cart', { ...storage, setItem: () => { throw new Error('Storage unavailable'); } }), false);
});
