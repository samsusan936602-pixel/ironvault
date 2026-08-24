"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { categories, siteConfig } from "@/config/site";
import { getFeaturedProducts } from "@/data/products";
import { ProductCard } from "@/components/product/ProductCard";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/Button";
import { Star, Truck, Shield, RotateCcw, ChevronRight } from "lucide-react";

export default function HomePage() {
  const featuredProducts = getFeaturedProducts();

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1920&q=80"
            alt="Motorcycle rider on the road"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex items-center h-full max-w-[1400px] mx-auto px-4 lg:px-8">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-4 font-medium"
            >
              Forged For The Ride
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-6xl lg:text-8xl leading-none mb-6"
            >
              <span className="block text-[#E5E5E7]">RIDE HARD.</span>
              <span className="block text-[#FF6B1A] text-glow-cta">GEAR SMARTER.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-[#A1A1A6] text-lg mb-8 max-w-lg"
            >
              Premium motorcycle lifestyle gear, rider essentials, and storage solutions. Built for riders, by riders — based in Denver, Colorado.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap gap-4"
            >
              <Button href="/shop/rider-essentials" size="lg" className="glow-cta">
                Shop Gear <ChevronRight size={18} />
              </Button>
              <Button href="/shop/gifts-for-riders" variant="outline" size="lg">
                Gift Guide
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="w-6 h-10 border-2 border-[#8E8E93] rounded-full flex items-start justify-center p-1.5">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-2 bg-[#FF6B1A] rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Trust Bar */}
      <section className="border-y border-[#1A1A1D] bg-[#0A0A0A]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: "Free Shipping", desc: "On orders over $99" },
              { icon: Shield, title: "Secure Checkout", desc: "256-bit SSL encryption" },
              { icon: RotateCcw, title: "7-Day Returns", desc: "Hassle-free return policy" },
              { icon: Star, title: "4.8/5 Rating", desc: "From 2,000+ riders" },
            ].map((item, i) => (
              <RevealOnScroll key={i} delay={i * 0.1} className="flex items-center gap-3">
                <item.icon size={24} className="text-[#FF6B1A] flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#E5E5E7]">{item.title}</p>
                  <p className="text-xs text-[#8E8E93]">{item.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 max-w-[1400px] mx-auto px-4 lg:px-8">
        <RevealOnScroll className="text-center mb-12">
          <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Explore</p>
          <h2 className="font-display text-5xl lg:text-6xl mb-4">
            <span className="metal-text">SHOP BY CATEGORY</span>
          </h2>
          <div className="divider-metal w-32 mx-auto" />
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => (
            <RevealOnScroll key={cat.id} delay={i * 0.1}>
              <Link href={`/shop/${cat.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="font-display text-2xl text-[#E5E5E7] mb-2 group-hover:text-[#FF6B1A] transition-colors">{cat.name}</h3>
                  <p className="text-xs text-[#A1A1A6] mb-3 line-clamp-2">{cat.description}</p>
                  <span className="text-xs uppercase tracking-wider text-[#FF6B1A] flex items-center gap-1 group-hover:gap-2 transition-all">
                    Shop Now <ChevronRight size={14} />
                  </span>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-metal py-20">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Top Picks</p>
              <h2 className="font-display text-5xl lg:text-6xl">
                <span className="metal-text">FEATURED GEAR</span>
              </h2>
            </div>
            <Button href="/shop/rider-essentials" variant="outline" size="md">
              View All <ChevronRight size={16} />
            </Button>
          </RevealOnScroll>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {featuredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Gift Guide Banner */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/products/gift-box/gift-box-002.jpg" alt="Gift for motorcycle rider" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black to-black/60" />
        </div>
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="max-w-xl">
            <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Gifts For Riders</p>
            <h2 className="font-display text-5xl lg:text-7xl mb-6 text-[#E5E5E7]">
              THE PERFECT GIFT FOR EVERY RIDER
            </h2>
            <p className="text-[#A1A1A6] text-lg mb-8">
              From curated gift boxes to garage upgrades — find something they'll actually use. Bundles save up to 23%.
            </p>
            <Button href="/shop/gifts-for-riders" size="lg" className="glow-cta">
              Shop Gift Guide <ChevronRight size={18} />
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-20 max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <RevealOnScroll>
            <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Our Story</p>
            <h2 className="font-display text-5xl lg:text-6xl mb-6">
              <span className="metal-text">BORN ON THE ROAD</span>
            </h2>
            <div className="divider-metal w-32 mb-6" />
            <p className="text-[#A1A1A6] text-base mb-4 leading-relaxed">
              IRONVAULT was founded in Denver, Colorado by riders who were tired of choosing between style, function, and quality. We design gear that looks as good off the bike as it performs on it.
            </p>
            <p className="text-[#A1A1A6] text-base mb-8 leading-relaxed">
              Every product in our lineup is road-tested by our team before it earns a place in our catalog. If we wouldn't ride with it, we won't sell it. That's our promise.
            </p>
            <Button href="/about" variant="outline" size="md">
              Read More <ChevronRight size={16} />
            </Button>
          </RevealOnScroll>
          <RevealOnScroll delay={0.2}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=1200&q=80" alt="IRONVAULT garage" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Reviews */}
      <section className="section-metal py-20">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="text-center mb-12">
            <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Reviews</p>
            <h2 className="font-display text-5xl lg:text-6xl">
              <span className="metal-text">WHAT RIDERS SAY</span>
            </h2>
          </RevealOnScroll>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Marcus T.", location: "Denver, CO", text: "Best riding gloves I've ever owned. The carbon fiber knuckles saved my hands on a low-side last month. Worth every penny.", rating: 5 },
              { name: "Sarah K.", location: "Boulder, CO", text: "Got the Rider Gift Box for my husband's birthday. He hasn't stopped raving about it. Premium quality and beautiful packaging.", rating: 5 },
              { name: "Jake R.", location: "Colorado Springs, CO", text: "The saddle bags are incredible. Full-grain leather, quick release, and they've been through 3 rain storms with zero leaks.", rating: 5 },
            ].map((review, i) => (
              <RevealOnScroll key={i} delay={i * 0.1}>
                <div className="card-industrial p-6 rounded-sm h-full">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: review.rating }).map((_, j) => (
                      <Star key={j} size={16} className="fill-[#FF6B1A] text-[#FF6B1A]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#A1A1A6] mb-4 italic">"{review.text}"</p>
                  <div>
                    <p className="text-sm font-medium text-[#E5E5E7]">{review.name}</p>
                    <p className="text-xs text-[#8E8E93]">{review.location}</p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
