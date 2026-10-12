import { products as importedProducts } from "@/data/products";
import { productPriceOverrides } from "@/config/pricing";
import type { Product } from "@/types";

// Merchant-confirmed availability is independent of the supplier scraper.
// Keep generated product descriptions, prices and identifiers untouched.
export const products: Product[] = importedProducts.map((product) => ({
  ...product,
  price: productPriceOverrides[product.id] ?? product.price,
  inStock: true,
  variants: product.variants.map((variant) => ({
    ...variant,
    options: variant.options.map((option) => ({ ...option, available: true })),
  })),
}));

export const getProductBySlug = (slug: string) => products.find((product) => product.slug === slug);
export const getProductsByCategory = (category: string) => products.filter((product) => product.category === category);
export const getProductsBySubcategory = (category: string, subcategory: string) => products.filter((product) => product.category === category && product.subcategory === subcategory);
export const getFeaturedProducts = () => products.filter((product) => product.badge === "featured" || product.badge === "hot").slice(0, 8);
export const getGiftProducts = () => getProductsByCategory("gifts-for-riders");
export const getAllProducts = () => products;
