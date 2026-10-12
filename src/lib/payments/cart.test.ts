import test from 'node:test';
import assert from 'node:assert/strict';
import { cartIdentity } from './cart';
test('cart identity is order-independent but tracks every item, quantity and variant', () => {
  const a = { productId: 'a', quantity: 1, variant: { name: 'Size', value: 'S' } };
  const b = { productId: 'b', quantity: 2 };
  assert.equal(cartIdentity([a,b]), cartIdentity([b,a]));
  assert.notEqual(cartIdentity([a]), cartIdentity([{ ...a, quantity: 2 }]));
  assert.notEqual(cartIdentity([a]), cartIdentity([{ ...a, variant: { name: 'Size', value: 'L' } }]));
  assert.notEqual(cartIdentity([a]), cartIdentity([]));
});
