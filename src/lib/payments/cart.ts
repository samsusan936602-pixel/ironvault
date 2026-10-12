type CartLine = { productId: string; quantity: number; variant?: { name: string; value: string } };
export function cartIdentity(items: CartLine[]): string {
  return JSON.stringify(items.map(item => [item.productId, item.quantity, item.variant?.name ?? '', item.variant?.value ?? '']).sort((a,b) => JSON.stringify(a).localeCompare(JSON.stringify(b))));
}
