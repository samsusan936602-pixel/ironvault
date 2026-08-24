const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  return res.json();
}

export const api = {
  products: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return fetchAPI<Product[]>(`/products${qs}`);
    },
    getBySlug: (slug: string) => fetchAPI<Product>(`/products/${slug}`),
    getByCategory: (category: string) => fetchAPI<Product[]>(`/products?category=${category}`),
    search: (query: string) => fetchAPI<Product[]>(`/products?q=${encodeURIComponent(query)}`),
  },
  cart: {
    get: () => fetchAPI<Cart>("/cart"),
    add: (item: { productId: string; quantity: number; variant?: string }) =>
      fetchAPI<Cart>("/cart/items", { method: "POST", body: JSON.stringify(item) }),
    update: (id: string, qty: number) =>
      fetchAPI<Cart>(`/cart/items/${id}`, { method: "PUT", body: JSON.stringify({ quantity: qty }) }),
    remove: (id: string) => fetchAPI<Cart>(`/cart/items/${id}`, { method: "DELETE" }),
  },
  auth: {
    login: (creds: { email: string; password: string }) =>
      fetchAPI<{ user: User; token: string }>("/auth/login", { method: "POST", body: JSON.stringify(creds) }),
    register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
      fetchAPI<{ user: User; token: string }>("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    logout: () => fetchAPI<void>("/auth/logout", { method: "POST" }),
    me: () => fetchAPI<User>("/auth/me"),
  },
  checkout: {
    createSession: (data: { items: CartItem[]; shipping: unknown; payment: unknown }) =>
      fetchAPI<{ sessionId: string; url: string }>("/checkout/sessions", { method: "POST", body: JSON.stringify(data) }),
  },
};

// Re-export types
import type { Product, Cart, User, CartItem } from "@/types";
