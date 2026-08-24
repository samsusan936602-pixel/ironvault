"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { getGiftProducts } from "@/data/products";
import { ProductCard } from "@/components/product/ProductCard";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/Button";
import { ChevronRight, Gift } from "lucide-react";

export default function GiftGuidePage() {
  const giftProducts = getGiftProducts();

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[400px] overflow-hidden">
        <div className="absolute inset-0">
          <img src="/images/products/gift-box/gift-box-002.jpg" alt="Gift for motorcycle rider" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/60 to-transparent" />
        </div>
        <div className="relative z-10 flex items-end h-full max-w-[1400px] mx-auto px-4 lg:px-8 pb-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Gifts For Riders</p>
            <h1 className="font-display text-6xl lg:text-7xl text-[#E5E5E7]">THE RIDER GIFT GUIDE</h1>
          </motion.div>
        </div>
      </section>

      {/* Intro */}
      <section className="max-w-3xl mx-auto px-4 lg:px-8 py-16 text-center">
        <RevealOnScroll>
          <Gift size={48} className="text-[#FF6B1A] mx-auto mb-6" />
          <p className="text-lg text-[#A1A1A6] leading-relaxed">
            Finding the perfect gift for a motorcycle rider doesn't have to be hard. We've curated the best riding gear, storage solutions, and garage upgrades — all road-tested and rider-approved. Bundles save up to 23%.
          </p>
        </RevealOnScroll>
      </section>

      {/* Gift Products */}
      <section className="max-w-[1400px] mx-auto px-4 lg:px-8 pb-20">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {giftProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      {/* Budget Guide */}
      <section className="section-metal py-20">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="font-display text-5xl mb-4"><span className="metal-text">GIFTS BY BUDGET</span></h2>
            <div className="divider-metal w-32 mx-auto" />
          </RevealOnScroll>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { range: "Under $50", desc: "Riding glasses, neck gaiters, wallet chains — perfect stocking stuffers", href: "/shop/rider-essentials?sub=riding-glasses" },
              { range: "$50 - $100", desc: "Riding gloves, tool bags, helmet hangers — gear they'll use every ride", href: "/shop/rider-essentials?sub=gloves" },
              { range: "$100+", desc: "Gift boxes, saddle bags, garage upgrades — the ultimate rider gifts", href: "/shop/gifts-for-riders" },
            ].map((tier, i) => (
              <RevealOnScroll key={i} delay={i * 0.1}>
                <Link href={tier.href} className="card-industrial p-8 rounded-sm block h-full group">
                  <h3 className="font-display text-3xl text-[#FF6B1A] mb-3">{tier.range}</h3>
                  <p className="text-sm text-[#A1A1A6] mb-4">{tier.desc}</p>
                  <span className="text-xs uppercase tracking-wider text-[#E5E5E7] group-hover:text-[#FF6B1A] flex items-center gap-1 transition-colors">Shop Now <ChevronRight size={14} /></span>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center max-w-2xl mx-auto px-4">
        <RevealOnScroll>
          <h2 className="font-display text-4xl text-[#E5E5E7] mb-4">STILL NOT SURE?</h2>
          <p className="text-[#A1A1A6] mb-8">Email us at support@veltisnova.com and we'll help you find the perfect gift for the rider in your life.</p>
          <Button href="/contact" size="lg" variant="outline">Get Help <ChevronRight size={18} /></Button>
        </RevealOnScroll>
      </section>
    </div>
  );
}
