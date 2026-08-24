export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  longDescription?: string;
  category: string;
  subcategory: string;
  price: number;
  compareAtPrice?: number;
  sku: string;
  images: string[];
  variants: ProductVariant[];
  specs: { label: string; value: string }[];
  features: string[];
  rating: number;
  reviewCount: number;
  tags: string[];
  badge?: string;
  inStock: boolean;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  options: { name: string; value: string; available: boolean }[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  subcategories: { slug: string; name: string }[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  variant?: { name: string; value: string };
  sku: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  total: number;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  date: string;
  category: string;
  readTime: string;
}
