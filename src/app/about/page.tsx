"use client";

import { motion } from "framer-motion";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ChevronRight, Wrench, Shield, Star, Truck } from "lucide-react";

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative h-[400px] overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=1920&q=80" alt="IRONVAULT garage" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/50 to-transparent" />
        </div>
        <div className="relative z-10 flex items-end h-full max-w-[1400px] mx-auto px-4 lg:px-8 pb-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Our Story</p>
            <h1 className="font-display text-6xl lg:text-7xl text-[#E5E5E7]">FORGED IN DENVER</h1>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-3xl mx-auto px-4 lg:px-8 py-16">
        <RevealOnScroll>
          <div className="divider-metal w-32 mb-8" />
          <p className="text-lg text-[#A1A1A6] mb-6 leading-relaxed">
            IRONVAULT was born in a Denver garage in 2023, founded by a group of riders who were tired of choosing between style, function, and quality. We believed motorcycle gear shouldn't just protect you on the road — it should look damn good off it too.
          </p>
          <p className="text-base text-[#A1A1A6] mb-6 leading-relaxed">
            What started as a passion project has grown into a full lifestyle brand. Every product in our catalog is road-tested by our team before it earns a place on our shelves. If we wouldn't ride with it, we won't sell it. That's our promise.
          </p>
          <p className="text-base text-[#A1A1A6] mb-12 leading-relaxed">
            Based in Denver, Colorado, we're proud to serve riders across the country. From rider essentials to garage organization, we're here to fuel your two-wheeled lifestyle.
          </p>
        </RevealOnScroll>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {[
            { icon: Shield, title: "Safety First", desc: "Every product is tested for durability and protection before it reaches our catalog." },
            { icon: Star, title: "Quality Without Compromise", desc: "We source premium materials — full-grain leather, solid steel, ballistic polycarbonate." },
            { icon: Wrench, title: "Rider-Designed", desc: "Our products are designed by riders, for riders. We know what works on the road." },
            { icon: Truck, title: "Fast & Free Shipping", desc: "Free shipping on orders over $99. Based in Denver, shipping nationwide." },
          ].map((val, i) => (
            <RevealOnScroll key={i} delay={i * 0.1}>
              <div className="card-industrial p-6 rounded-sm">
                <val.icon size={28} className="text-[#FF6B1A] mb-4" />
                <h3 className="font-display text-xl text-[#E5E5E7] mb-2">{val.title}</h3>
                <p className="text-sm text-[#A1A1A6]">{val.desc}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>

        <RevealOnScroll>
          <div className="text-center py-8">
            <Button href="/shop/rider-essentials" size="lg" className="glow-cta">Shop Our Gear <ChevronRight size={18} /></Button>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
