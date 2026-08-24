"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Globe2, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0A0A0A] border-t border-[#1A1A1D] mt-auto">
      {/* Newsletter */}
      <div className="section-metal border-b border-[#1A1A1D]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-4xl lg:text-5xl mb-4">
              <span className="metal-text">JOIN THE VAULT</span>
            </h2>
            <p className="text-[#A1A1A6] mb-8 text-sm">
              Get 10% off your first order plus exclusive drops, riding tips, and early access to new gear.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="ENTER YOUR EMAIL"
                className="input-industrial flex-1 rounded-sm px-4 py-3 text-sm uppercase tracking-wider"
              />
              <button type="submit" className="btn-industrial bg-[#FF6B1A] text-white hover:bg-[#E55A0F] px-8 py-3 rounded-sm text-sm uppercase tracking-wider glow-cta">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="font-display text-3xl tracking-wider text-[#E5E5E7] hover:text-[#FF6B1A] transition-colors">
              IRON<span className="text-[#FF6B1A]">VAULT</span>
            </Link>
            <p className="mt-4 text-xs text-[#A1A1A6] leading-relaxed">
              {siteConfig.description}. Built for riders, by riders.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#8E8E93] mb-4">Shop</h4>
            <ul className="space-y-2">
              <li><Link href="/shop/rider-essentials" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Rider Essentials</Link></li>
              <li><Link href="/shop/motorcycle-storage" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Motorcycle Storage</Link></li>
              <li><Link href="/shop/garage" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Garage</Link></li>
              <li><Link href="/shop/gifts-for-riders" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Gifts For Riders</Link></li>
              <li><Link href="/gift-guide" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Gift Guide</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#8E8E93] mb-4">Support</h4>
            <ul className="space-y-2">
              <li><Link href="/contact" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Contact Us</Link></li>
              <li><Link href="/legal/shipping-policy" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Shipping</Link></li>
              <li><Link href="/legal/refund-policy" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Returns & Refunds</Link></li>
              <li><Link href="/login" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Track Order</Link></li>
              <li><Link href="/account" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#8E8E93] mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="/legal/privacy-policy" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal/terms-of-service" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Terms of Service</Link></li>
              <li><Link href="/legal/cookie-policy" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Cookie Policy</Link></li>
              <li><Link href="/legal/accessibility" className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A] transition-colors">Accessibility</Link></li>
            </ul>
          </div>

          {/* Legal business details */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#8E8E93] mb-4">Business Details</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-[#A1A1A6]">
                <MapPin size={16} className="mt-0.5 flex-shrink-0 text-[#FF6B1A]" />
                <span><strong className="font-medium text-[#E5E5E7]">VELTIS NOVA</strong><br />5152 N Edgewood Dr, Suite 300<br />Provo, UT 84604<br />Utah County</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-[#A1A1A6]">
                <Mail size={16} className="mt-0.5 flex-shrink-0 text-[#FF6B1A]" />
                <span><span className="block text-xs uppercase tracking-wider text-[#8E8E93]">Support</span><a href="mailto:support@veltisnova.com" className="hover:text-[#FF6B1A] transition-colors">support@veltisnova.com</a></span>
              </li>
              <li className="flex items-start gap-2 text-sm text-[#A1A1A6]">
                <Mail size={16} className="mt-0.5 flex-shrink-0 text-[#FF6B1A]" />
                <span><span className="block text-xs uppercase tracking-wider text-[#8E8E93]">Legal inquiries</span><a href="mailto:support@veltisnova.com" className="hover:text-[#FF6B1A] transition-colors break-all">support@veltisnova.com</a></span>
              </li>
              <li className="flex items-center gap-2 text-sm text-[#A1A1A6]">
                <Globe2 size={16} className="flex-shrink-0 text-[#FF6B1A]" />
                <a href="https://veltisnova.com" className="hover:text-[#FF6B1A] transition-colors">veltisnova.com</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#1A1A1D]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#8E8E93]">
              © {new Date().getFullYear()} VELTIS NOVA. All rights reserved. Registered in Utah, USA.
            </p>
            <div className="flex items-center gap-2">
              {/* Visa */}
              <div className="h-8 px-2 flex items-center justify-center bg-[#0F2B5B] rounded">
                <span className="text-white text-[11px] font-bold italic tracking-wider" style={{ fontFamily: 'Arial, sans-serif' }}>VISA</span>
              </div>
              {/* Mastercard */}
              <div className="h-8 w-12 flex items-center justify-center bg-[#1A1A1D] rounded relative">
                <div className="flex items-center">
                  <div className="w-5 h-5 rounded-full bg-[#EB001B] -mr-2.5"></div>
                  <div className="w-5 h-5 rounded-full bg-[#F79E1B] opacity-80"></div>
                </div>
              </div>
              {/* Amex */}
              <div className="h-8 px-2 flex items-center justify-center bg-[#1F72CD] rounded">
                <span className="text-white text-[7px] font-bold leading-tight text-center" style={{ fontFamily: 'Arial, sans-serif' }}>AMEX</span>
              </div>
              {/* Discover */}
              <div className="h-8 px-2 flex items-center justify-center bg-white rounded relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#F76B1C] opacity-80"></div>
                <span className="text-[#1A1A1D] text-[8px] font-bold relative z-10" style={{ fontFamily: 'Arial, sans-serif' }}>DISC</span>
              </div>
              {/* PayPal */}
              <div className="h-8 px-2 flex items-center justify-center bg-white rounded">
                <span className="text-[11px] font-bold" style={{ fontFamily: 'Arial, sans-serif' }}>
                  <span className="text-[#003087]">Pay</span><span className="text-[#009CDE]">Pal</span>
                </span>
              </div>
              {/* Apple Pay */}
              <div className="h-8 px-2 flex items-center justify-center bg-[#1A1A1D] rounded gap-1">
                <svg width="12" height="14" viewBox="0 0 24 28" fill="white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19.1 21.1c-1 2.3-2.2 4.5-4 4.5c-1.7 0-2.2-1.1-4.2-1.1c-2 0-2.6 1.1-4.2 1.1c-1.8 0-3.1-2-4.1-4.3C-0.5 17.8-0.8 12.3 2 9.5c1.4-1.4 3.2-2.1 4.9-2.1c1.8 0 2.9 1.1 4.2 1.1c1.3 0 2.1-1.1 4.2-1.1c1.5 0 3.1 0.8 4.2 2.2C15.5 11.5 15.9 16.8 19.1 21.1z M13.3 5.6c0.7-0.9 1.3-2.2 1.1-3.6c-1.2 0.1-2.5 0.8-3.3 1.8c-0.7 0.8-1.3 2.2-1.1 3.5C11.3 7.4 12.5 6.6 13.3 5.6z"/>
                </svg>
                <span className="text-white text-[9px] font-medium" style={{ fontFamily: 'Arial, sans-serif' }}>Pay</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
