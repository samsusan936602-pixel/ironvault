"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { navLinks, categories } from "@/config/site";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ShoppingBag, Search, User } from "lucide-react";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaMenu, setMegaMenu] = useState<string | null>(null);
  const totalItems = useCartStore((s) => s.getTotalItems());
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#0A0A0A] border-b border-[#1A1A1D] text-center py-2 text-xs tracking-widest uppercase text-[#A1A1A6]">
        <span className="text-[#FF6B1A] font-bold">FREE SHIPPING</span> on orders over $99 —{" "}
        <Link href="/shop/gifts-for-riders" className="link-underline text-[#C7C7CC]">Shop Gift Guide</Link>
      </div>

      {/* Main Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "glass shadow-lg" : "bg-[#0A0A0A]"}`}
        onMouseLeave={() => setMegaMenu(null)}
      >
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Mobile menu button */}
            <button className="lg:hidden text-[#E5E5E7]" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-display text-2xl lg:text-3xl tracking-wider text-[#E5E5E7] group-hover:text-[#FF6B1A] transition-colors">
                IRON<span className="text-[#FF6B1A]">VAULT</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <div
                  key={link.href}
                  onMouseEnter={() => setMegaMenu(link.mega ? link.category || link.href : null)}
                >
                  <Link
                    href={link.href}
                    className="text-sm uppercase tracking-wider text-[#A1A1A6] hover:text-[#E5E5E7] transition-colors link-underline"
                  >
                    {link.label}
                  </Link>
                </div>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button className="text-[#A1A1A6] hover:text-[#E5E5E7] transition-colors">
                <Search size={20} />
              </button>
              <Link href="/login" className="text-[#A1A1A6] hover:text-[#E5E5E7] transition-colors hidden sm:block">
                <User size={20} />
              </Link>
              <button onClick={openCart} className="relative text-[#A1A1A6] hover:text-[#E5E5E7] transition-colors">
                <ShoppingBag size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#FF6B1A] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mega Menu */}
        <AnimatePresence>
          {megaMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden glass border-t border-[#1A1A1D]"
            >
              <div className="max-w-[1400px] mx-auto px-8 py-8">
                {(() => {
                  const cat = categories.find((c) => c.slug === megaMenu);
                  if (!cat) return null;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                      <div className="md:col-span-1">
                        <h3 className="font-display text-2xl text-[#E5E5E7] mb-2">{cat.name}</h3>
                        <p className="text-sm text-[#A1A1A6] mb-4">{cat.description}</p>
                        <Link href={`/shop/${cat.slug}`} className="text-xs uppercase tracking-wider text-[#FF6B1A] hover:text-[#E55A0F] link-underline">
                          Shop All →
                        </Link>
                      </div>
                      <div className="md:col-span-2 grid grid-cols-2 gap-4">
                        {cat.subcategories.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/shop/${cat.slug}?sub=${sub.slug}`}
                            className="block p-4 rounded-sm bg-[#1A1A1D] hover:bg-[#232323] border border-[#2C2C2E] hover:border-[#3A3A3C] transition-all group"
                          >
                            <span className="text-sm text-[#E5E5E7] group-hover:text-[#FF6B1A] transition-colors">{sub.name}</span>
                          </Link>
                        ))}
                      </div>
                      <div className="md:col-span-1 relative h-32 overflow-hidden rounded-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden bg-[#0A0A0A] border-t border-[#1A1A1D]"
            >
              <nav className="flex flex-col p-4 gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-3 px-4 text-sm uppercase tracking-wider text-[#A1A1A6] hover:text-[#FF6B1A] hover:bg-[#1A1A1D] rounded-sm transition-all"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link href="/login" onClick={() => setMobileOpen(false)} className="py-3 px-4 text-sm uppercase tracking-wider text-[#A1A1A6] hover:text-[#FF6B1A] hover:bg-[#1A1A1D] rounded-sm transition-all">
                  Account
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
