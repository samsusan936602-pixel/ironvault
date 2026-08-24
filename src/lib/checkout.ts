import { products } from "@/data/products";
import { siteConfig } from "@/config/site";

export type CheckoutItemInput = {
  productId: string;
  quantity: number;
  variant?: { name: string; value: string };
};

export type CheckoutItem = {
  productId: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  variant?: { name: string; value: string };
};

export type ShippingRate = {
  name: string;
  description: string;
  amount: number;
};

const MAX_ITEMS_PER_ORDER = 20;
const MAX_QUANTITY_PER_ITEM = 10;

export function toCents(amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Amount must be a non-negative number.");
  }

  return Math.round(amount * 100);
}

export function getShippingRates(subtotal: number): ShippingRate[] {
  const { freeThreshold, standardRate, expeditedRate, overnightRate } = siteConfig.shipping;
  const standardRateAmount = subtotal >= freeThreshold ? 0 : toCents(standardRate);

  return [
    {
      name: standardRateAmount === 0 ? "Free Standard Shipping" : "Standard Shipping",
      description: "3–5 business days",
      amount: standardRateAmount,
    },
    { name: "Expedited Shipping", description: "2 business days", amount: toCents(expeditedRate) },
    { name: "Overnight Shipping", description: "1 business day", amount: toCents(overnightRate) },
  ];
}

export function normalizeCheckoutItems(value: unknown): CheckoutItem[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_ITEMS_PER_ORDER) {
    throw new Error("Your cart is empty or contains too many items.");
  }

  const quantities = new Map<string, CheckoutItemInput>();

  for (const item of value) {
    if (!item || typeof item !== "object") {
      throw new Error("Invalid cart item.");
    }

    const { productId, quantity, variant } = item as Partial<CheckoutItemInput>;
    if (typeof productId !== "string" || !Number.isInteger(quantity) || !quantity || quantity < 1) {
      throw new Error("Invalid cart item.");
    }

    if (variant && (typeof variant.name !== "string" || typeof variant.value !== "string")) {
      throw new Error("Invalid cart item.");
    }

    const key = `${productId}::${variant?.name ?? ""}::${variant?.value ?? ""}`;
    const existing = quantities.get(key);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > MAX_QUANTITY_PER_ITEM) {
      throw new Error("The requested quantity exceeds the purchase limit.");
    }
    quantities.set(key, { productId, quantity: nextQuantity, variant });
  }

  return [...quantities.values()].map(({ productId, quantity, variant }) => {
    const product = products.find((candidate) => candidate.id === productId);
    if (!product || !product.inStock) {
      throw new Error("One or more products are unavailable.");
    }

    if (variant && !product.variants.some((productVariant) =>
      productVariant.name === variant.name && productVariant.options.some((option) => option.value === variant.value && option.available)
    )) {
      throw new Error("One or more selected variants are unavailable.");
    }

    return {
      productId: product.id,
      name: product.name,
      sku: product.sku,
      image: product.images[0] ?? "",
      price: product.price,
      quantity,
      variant,
    };
  });
}
