"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { siteConfig } from "@/config/site";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";

export default function ContactPage() {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Message sent! We'll respond within 24 hours.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-16">
      <RevealOnScroll className="text-center mb-12">
        <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Get In Touch</p>
        <h1 className="font-display text-6xl lg:text-7xl mb-4"><span className="metal-text">CONTACT US</span></h1>
        <div className="divider-metal w-32 mx-auto" />
      </RevealOnScroll>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Info */}
        <RevealOnScroll>
          <div className="space-y-6">
            <div className="card-industrial p-6 rounded-sm">
              <div className="flex items-start gap-4">
                <MapPin size={24} className="text-[#FF6B1A] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-[#E5E5E7] mb-1">Visit Us</h3>
                  <p className="text-sm text-[#A1A1A6]">{siteConfig.address.street}<br />{siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}<br />{siteConfig.address.country}</p>
                </div>
              </div>
            </div>
            <div className="card-industrial p-6 rounded-sm">
              <div className="flex items-start gap-4">
                <Mail size={24} className="text-[#FF6B1A] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-[#E5E5E7] mb-1">Email Us</h3>
                  <a href={`mailto:${siteConfig.email}`} className="text-sm text-[#A1A1A6] hover:text-[#FF6B1A]">{siteConfig.email}</a>
                </div>
              </div>
            </div>
            <div className="card-industrial p-6 rounded-sm">
              <div className="flex items-start gap-4">
                <Phone size={24} className="text-[#FF6B1A] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-[#E5E5E7] mb-1">Call Us</h3>
                  <p className="text-sm text-[#A1A1A6]">{siteConfig.phone}</p>
                </div>
              </div>
            </div>
            <div className="card-industrial p-6 rounded-sm">
              <div className="flex items-start gap-4">
                <Clock size={24} className="text-[#FF6B1A] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-[#E5E5E7] mb-1">Business Hours</h3>
                  <p className="text-sm text-[#A1A1A6]">Mon - Fri: 9:00 AM - 6:00 PM MST<br />Sat: 10:00 AM - 4:00 PM MST<br />Sun: Closed</p>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Contact Form */}
        <RevealOnScroll delay={0.2}>
          <form onSubmit={handleSubmit} className="card-industrial p-8 rounded-sm space-y-4">
            <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">SEND A MESSAGE</h2>
            <Input label="Your Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="John Rider" />
            <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="you@example.com" />
            <Input label="Subject" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} placeholder="How can we help?" />
            <div>
              <label className="block mb-2 text-xs font-medium uppercase tracking-wider text-[#A1A1A6]">Message</label>
              <textarea value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} rows={5} placeholder="Tell us more..." className="input-industrial w-full rounded-sm px-4 py-3 text-sm resize-none" />
            </div>
            <Button type="submit" size="lg" fullWidth className="glow-cta">Send Message <Send size={16} /></Button>
          </form>
        </RevealOnScroll>
      </div>
    </div>
  );
}
