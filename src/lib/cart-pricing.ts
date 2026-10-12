import { products } from './catalog';
import type { CartItem } from '@/types';

export function refreshCartPrices(items: CartItem[]): CartItem[] {
  return items.map(item => {
    const product = products.find(product => product.id === item.productId);
    return product ? { ...item, price: product.price } : item;
  });
}
