"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Product } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/components/ui/Toast";
import { ShoppingBag, Star } from "lucide-react";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { showToast } = useToast();
  const discount = calculateDiscount(product.price, product.compareAtPrice);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      quantity: 1,
      sku: product.sku,
      variant: product.variants[0]?.options[0] ? { name: product.variants[0].name, value: product.variants[0].options[0].value } : undefined,
    });
    showToast(`Added ${product.name} to cart`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.08, 0.4) }}
    >
      <Link
        href={`/product/${product.slug}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="card-industrial group block rounded-sm overflow-hidden"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-[#1A1A1D]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hovered && product.images[1] ? product.images[1] : product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
          />
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.badge && (
              <Badge variant={product.badge as "sale" | "new" | "hot" | "featured"}>
                {product.badge === "sale" ? `-${discount}%` : product.badge}
              </Badge>
            )}
          </div>
          {/* Quick Add */}
          <div className={`absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent transition-all duration-300 ${hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
            <button
              onClick={handleQuickAdd}
              className="btn-industrial w-full bg-[#FF6B1A] text-white hover:bg-[#E55A0F] py-2.5 rounded-sm text-xs uppercase tracking-wider flex items-center justify-center gap-2 glow-cta"
            >
              <ShoppingBag size={14} /> Quick Add
            </button>
          </div>
        </div>
        {/* Info */}
        <div className="p-4">
          <div className="flex items-center gap-1 mb-1.5">
            <Star size={12} className="fill-[#FF6B1A] text-[#FF6B1A]" />
            <span className="text-xs text-[#A1A1A6]">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-[#8E8E93]">({product.reviewCount})</span>
          </div>
          <h3 className="text-sm font-medium text-[#E5E5E7] mb-1 line-clamp-1 group-hover:text-[#FF6B1A] transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-[#A1A1A6] mb-3 line-clamp-2">{product.description}</p>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg text-[#E5E5E7]">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-xs text-[#8E8E93] line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
