"use client";

import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { categories } from "@/config/site";
import { getProductsByCategory, getProductsBySubcategory } from "@/data/products";
import { ProductCard } from "@/components/product/ProductCard";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { useState, useMemo } from "react";
import Link from "next/link";
import { SlidersHorizontal, ChevronRight } from "lucide-react";

export default function CategoryPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const categorySlug = params.category as string;
  const subFilter = searchParams.get("sub");
  const [sortBy, setSortBy] = useState("featured");

  const category = categories.find((c) => c.slug === categorySlug);

  const allProducts = useMemo(() => {
    if (subFilter) {
      return getProductsBySubcategory(categorySlug, subFilter);
    }
    return getProductsByCategory(categorySlug);
  }, [categorySlug, subFilter]);

  const products = useMemo(() => {
    const sorted = [...allProducts];
    if (sortBy === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [allProducts, sortBy]);

  if (!category) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-4xl text-[#E5E5E7] mb-4">Category Not Found</h1>
          <Link href="/" className="text-[#FF6B1A] link-underline">Return Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative h-[300px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/60 to-black/30" />
        <div className="absolute bottom-0 left-0 right-0 p-8 max-w-[1400px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <nav className="flex items-center gap-2 text-xs text-[#8E8E93] mb-3">
              <Link href="/" className="hover:text-[#FF6B1A]">Home</Link>
              <ChevronRight size={12} />
              <Link href="/shop/rider-essentials" className="hover:text-[#FF6B1A]">Shop</Link>
              <ChevronRight size={12} />
              <span className="text-[#E5E5E7]">{category.name}</span>
            </nav>
            <h1 className="font-display text-5xl lg:text-6xl text-[#E5E5E7] mb-2">{category.name}</h1>
            <p className="text-[#A1A1A6] text-sm max-w-xl">{category.description}</p>
          </motion.div>
        </div>
      </section>

      {/* Subcategory Filters */}
      {category.subcategories.length > 0 && (
        <div className="border-b border-[#1A1A1D] bg-[#0A0A0A] sticky top-16 lg:top-20 z-30">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-4 flex items-center gap-4 overflow-x-auto">
            <Link
              href={`/shop/${category.slug}`}
              className={`text-xs uppercase tracking-wider whitespace-nowrap px-4 py-2 rounded-sm transition-colors ${!subFilter ? "bg-[#FF6B1A] text-white" : "bg-[#1A1A1D] text-[#A1A1A6] hover:text-[#E5E5E7]"}`}
            >
              All
            </Link>
            {category.subcategories.map((sub) => (
              <Link
                key={sub.slug}
                href={`/shop/${category.slug}?sub=${sub.slug}`}
                className={`text-xs uppercase tracking-wider whitespace-nowrap px-4 py-2 rounded-sm transition-colors ${subFilter === sub.slug ? "bg-[#FF6B1A] text-white" : "bg-[#1A1A1D] text-[#A1A1A6] hover:text-[#E5E5E7]"}`}
              >
                {sub.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      <section className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <p className="text-sm text-[#A1A1A6]">{products.length} products</p>
          <div className="flex items-center gap-3">
            <SlidersHorizontal size={16} className="text-[#8E8E93]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-industrial rounded-sm px-3 py-2 text-xs uppercase tracking-wider"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[#A1A1A6] mb-4">No products found in this category.</p>
            <Link href="/shop/rider-essentials" className="text-[#FF6B1A] link-underline text-sm">Browse All Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
