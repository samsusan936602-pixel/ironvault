import assert from "node:assert/strict";
import test from "node:test";
import { getShippingRates, normalizeCheckoutItems, toCents } from "./checkout";

test("converts USD amounts to exact cents", () => {
  assert.equal(toCents(24.95), 2495);
  assert.equal(toCents(19.995), 2000);
  assert.throws(() => toCents(-1), /non-negative/);
});

test("keeps the site shipping policy at checkout", () => {
  assert.deepEqual(getShippingRates(98.99).map((rate) => rate.amount), [795, 1995, 3495]);
  assert.deepEqual(getShippingRates(99).map((rate) => rate.amount), [0, 1995, 3495]);
});

test("resolves products and pricing from the server catalog", () => {
  const items = normalizeCheckoutItems([
    { productId: "glo-001", quantity: 2 },
    { productId: "glo-001", quantity: 1 },
  ]);

  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 3);
  assert.equal(items[0].price, 24.95);
  assert.throws(() => normalizeCheckoutItems([{ productId: "missing", quantity: 1 }]), /unavailable/);
});
