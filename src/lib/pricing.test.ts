import assert from 'node:assert/strict';
import test from 'node:test';
import { products as importedProducts } from '@/data/products';
import { products } from './catalog';
import { normalizeCheckoutItems } from './checkout';
import { refreshCartPrices } from './cart-pricing';
import { productPriceOverrides } from '@/config/pricing';
import type { CartItem } from '@/types';

test('only the six selected items increase into the requested range', () => {
  assert.equal(Object.keys(productPriceOverrides).length, 6);
  for (const base of importedProducts) {
    const product = products.find(product => product.id === base.id)!;
    const override = productPriceOverrides[base.id];
    if (override !== undefined) {
      assert.ok(product.price > base.price);
      assert.ok(product.price >= 70 && product.price <= 80);
    } else assert.equal(product.price, base.price);
    assert.equal(product.compareAtPrice, base.compareAtPrice);
  }
});
test('stored cart prices and server checkout resolve to the same new prices', () => {
  for (const id of Object.keys(productPriceOverrides)) {
    const base = importedProducts.find(product => product.id === id)!;
    const cached: CartItem = { productId:id,slug:base.slug,name:base.name,price:base.price,quantity:2,sku:base.sku,image:base.images[0] };
    const [refreshed] = refreshCartPrices([cached]);
    const [checkout] = normalizeCheckoutItems([{productId:id,quantity:2,price:0.01}]);
    assert.equal(refreshed.price, productPriceOverrides[id]);
    assert.equal(checkout.price, refreshed.price);
    assert.equal(refreshed.quantity, 2);
    assert.equal(cached.price, base.price);
  }
});
