"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { getProductBySlug, products } from "@/data/products";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/components/ui/Toast";
import { formatPrice, calculateDiscount, cn } from "@/lib/utils";
import { Star, ShoppingBag, Heart, Truck, Shield, RotateCcw, ChevronRight, Check, Minus, Plus } from "lucide-react";

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const product = getProductBySlug(slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [variants, setVariants] = useState<Record<string, string>>({});

  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useAuthStore((s) => s.toggleWishlist);
  const isInWishlist = useAuthStore((s) => s.isInWishlist);
  const { showToast } = useToast();

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-4xl text-[#E5E5E7] mb-4">Product Not Found</h1>
          <Link href="/shop/rider-essentials" className="text-[#FF6B1A] link-underline">Browse Products</Link>
        </div>
      </div>
    );
  }

  const discount = calculateDiscount(product.price, product.compareAtPrice);
  const relatedProducts = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    const missingVariant = product.variants.find((v) => !variants[v.id]);
    if (missingVariant) {
      showToast(`Please select ${missingVariant.name}`, "error");
      return;
    }
    const selectedVariant = product.variants.find((v) => variants[v.id]);
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      quantity,
      sku: product.sku,
      variant: selectedVariant
        ? { name: selectedVariant.name, value: selectedVariant.options.find((o) => o.value === variants[selectedVariant.id])?.name || "" }
        : undefined,
    });
    showToast(`Added ${quantity} × ${product.name} to cart`);
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="border-b border-[#1A1A1D]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-xs text-[#8E8E93]">
            <Link href="/" className="hover:text-[#FF6B1A]">Home</Link>
            <ChevronRight size={12} />
            <Link href={`/shop/${product.category}`} className="hover:text-[#FF6B1A] capitalize">{product.category.replace(/-/g, " ")}</Link>
            <ChevronRight size={12} />
            <span className="text-[#E5E5E7]">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Detail */}
      <section className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <div>
            <motion.div
              key={selectedImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="aspect-square overflow-hidden rounded-sm bg-[#1A1A1D] mb-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.images[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={cn(
                    "w-20 h-20 overflow-hidden rounded-sm border-2 transition-all",
                    selectedImage === i ? "border-[#FF6B1A]" : "border-[#2C2C2E] hover:border-[#3A3A3C]"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              {product.badge && (
                <Badge variant={product.badge as "sale" | "new" | "hot" | "featured"}>
                  {product.badge === "sale" && discount > 0 ? `-${discount}%` : product.badge.toUpperCase()}
                </Badge>
              )}
              <div className="flex items-center gap-1">
                <Star size={14} className="fill-[#FF6B1A] text-[#FF6B1A]" />
                <span className="text-sm text-[#A1A1A6]">{product.rating.toFixed(1)} ({product.reviewCount} reviews)</span>
              </div>
            </div>

            <h1 className="font-display text-4xl lg:text-5xl text-[#E5E5E7] mb-4">{product.name}</h1>

            <div className="flex items-center gap-3 mb-6">
              <span className="font-display text-3xl text-[#FF6B1A]">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-lg text-[#8E8E93] line-through">{formatPrice(product.compareAtPrice)}</span>
              )}
              {discount > 0 && (
                <span className="text-xs bg-[#D32F2F] text-white px-2 py-1 rounded-sm font-bold">SAVE {discount}%</span>
              )}
            </div>

            <p className="text-[#A1A1A6] text-sm mb-6 leading-relaxed">{product.longDescription}</p>

            {/* SKU */}
            <p className="text-xs text-[#8E8E93] font-mono mb-6">SKU: {product.sku}</p>

            {/* Variants */}
            {product.variants.map((variant) => (
              <div key={variant.id} className="mb-6">
                <label className="block text-xs uppercase tracking-wider text-[#A1A1A6] mb-3">
                  {variant.name}: <span className="text-[#E5E5E7]">{variants[variant.id] || "Select"}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {variant.options.map((opt) => (
                    <button
                      key={opt.value}
                      disabled={!opt.available}
                      onClick={() => setVariants({ ...variants, [variant.id]: opt.value })}
                      className={cn(
                        "px-4 py-2 text-sm rounded-sm border transition-all",
                        variants[variant.id] === opt.value
                          ? "border-[#FF6B1A] bg-[#FF6B1A]/10 text-[#FF6B1A]"
                          : "border-[#2C2C2E] text-[#A1A1A6] hover:border-[#3A3A3C] hover:text-[#E5E5E7]",
                        !opt.available && "opacity-40 cursor-not-allowed line-through"
                      )}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-xs uppercase tracking-wider text-[#A1A1A6] mb-3">Quantity</label>
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-[#1A1A1D] border border-[#2C2C2E] rounded-sm">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-[#A1A1A6] hover:text-[#E5E5E7]">
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center text-sm text-[#E5E5E7]">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 flex items-center justify-center text-[#A1A1A6] hover:text-[#E5E5E7]">
                    <Plus size={16} />
                  </button>
                </div>
                {product.inStock ? (
                  <span className="text-xs text-[#4CAF50] flex items-center gap-1">
                    <Check size={14} /> In Stock
                  </span>
                ) : (
                  <span className="text-xs text-[#D32F2F]">Out of Stock</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <Button onClick={handleAddToCart} size="lg" className="flex-1 glow-cta">
                <ShoppingBag size={18} /> Add to Cart
              </Button>
              <button
                onClick={() => {
                  toggleWishlist(product.id);
                  showToast(isInWishlist(product.id) ? "Removed from wishlist" : "Added to wishlist");
                }}
                className="w-14 h-14 flex items-center justify-center border border-[#2C2C2E] rounded-sm hover:border-[#FF6B1A] transition-colors"
              >
                <Heart size={20} className={isInWishlist(product.id) ? "fill-[#FF6B1A] text-[#FF6B1A]" : "text-[#A1A1A6]"} />
              </button>
            </div>

            {/* Trust */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-[#1A1A1D] rounded-sm border border-[#2C2C2E]">
              {[
                { icon: Truck, label: "Free Shipping over $99" },
                { icon: RotateCcw, label: "7-Day Returns" },
                { icon: Shield, label: "Secure Checkout" },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center text-center gap-2">
                  <item.icon size={20} className="text-[#FF6B1A]" />
                  <span className="text-xs text-[#A1A1A6]">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features & Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-16">
          <div>
            <h2 className="font-display text-3xl text-[#E5E5E7] mb-6">Key Features</h2>
            <ul className="space-y-3">
              {product.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check size={18} className="text-[#FF6B1A] mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-[#A1A1A6]">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-3xl text-[#E5E5E7] mb-6">Specifications</h2>
            <div className="border border-[#1A1A1D] rounded-sm overflow-hidden">
              {product.specs.map((spec, i) => (
                <div key={i} className={cn("flex border-b border-[#1A1A1D] last:border-b-0", i % 2 === 0 ? "bg-[#0A0A0A]" : "bg-[#1A1A1D]")}>
                  <div className="w-1/3 px-4 py-3 text-xs uppercase tracking-wider text-[#8E8E93]">{spec.label}</div>
                  <div className="w-2/3 px-4 py-3 text-sm text-[#E5E5E7]">{spec.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="section-metal py-20">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
            <h2 className="font-display text-4xl text-[#E5E5E7] mb-8">
              <span className="metal-text">YOU MAY ALSO LIKE</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
