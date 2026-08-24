"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Package, Heart, MapPin, Settings, LogOut, ChevronRight } from "lucide-react";

export default function AccountPage() {
  const { user, isAuthenticated, logout, wishlist } = useAuthStore();
  const { showToast } = useToast();
  const [tab, setTab] = useState("orders");

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-4xl text-[#E5E5E7] mb-4">Please Sign In</h1>
          <p className="text-[#A1A1A6] mb-8">You need to be logged in to view your account.</p>
          <div className="flex gap-4 justify-center">
            <Button href="/login" size="lg" className="glow-cta">Sign In</Button>
            <Button href="/register" variant="outline" size="lg">Create Account</Button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "orders", label: "Orders", icon: Package },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "addresses", label: "Addresses", icon: MapPin },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
      <h1 className="font-display text-5xl mb-2"><span className="metal-text">MY ACCOUNT</span></h1>
      <p className="text-[#A1A1A6] mb-8">Welcome back, {user?.firstName}</p>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card-industrial p-4 rounded-sm">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-sm transition-all ${tab === t.id ? "bg-[#FF6B1A] text-white" : "text-[#A1A1A6] hover:bg-[#1A1A1D] hover:text-[#E5E5E7]"}`}>
                <t.icon size={18} /> {t.label}
              </button>
            ))}
            <button onClick={() => { logout(); showToast("Signed out"); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-[#D32F2F] hover:bg-[#1A1A1D] transition-all">
              <LogOut size={18} /> Sign Out
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {tab === "orders" && (
            <div className="card-industrial p-6 rounded-sm">
              <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">ORDER HISTORY</h2>
              <div className="text-center py-12">
                <Package size={48} className="text-[#2C2C2E] mx-auto mb-4" />
                <p className="text-[#A1A1A6] text-sm mb-4">No orders yet</p>
                <Button href="/shop/rider-essentials" size="md">Start Shopping <ChevronRight size={16} /></Button>
              </div>
            </div>
          )}
          {tab === "wishlist" && (
            <div className="card-industrial p-6 rounded-sm">
              <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">WISHLIST</h2>
              {wishlist.length === 0 ? (
                <div className="text-center py-12">
                  <Heart size={48} className="text-[#2C2C2E] mx-auto mb-4" />
                  <p className="text-[#A1A1A6] text-sm mb-4">Your wishlist is empty</p>
                  <Button href="/shop/rider-essentials" size="md">Browse Products</Button>
                </div>
              ) : (
                <p className="text-[#A1A1A6] text-sm">{wishlist.length} items in wishlist</p>
              )}
            </div>
          )}
          {tab === "addresses" && (
            <div className="card-industrial p-6 rounded-sm">
              <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">SAVED ADDRESSES</h2>
              <div className="text-center py-12">
                <MapPin size={48} className="text-[#2C2C2E] mx-auto mb-4" />
                <p className="text-[#A1A1A6] text-sm mb-4">No saved addresses</p>
                <Button href="/checkout" size="md">Add Address at Checkout</Button>
              </div>
            </div>
          )}
          {tab === "settings" && (
            <div className="card-industrial p-6 rounded-sm">
              <h2 className="font-display text-2xl text-[#E5E5E7] mb-6">ACCOUNT SETTINGS</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-[#1A1A1D]"><span className="text-sm text-[#A1A1A6]">Email</span><span className="text-sm text-[#E5E5E7]">{user?.email}</span></div>
                <div className="flex justify-between items-center py-3 border-b border-[#1A1A1D]"><span className="text-sm text-[#A1A1A6]">Name</span><span className="text-sm text-[#E5E5E7]">{user?.firstName} {user?.lastName}</span></div>
                <div className="flex justify-between items-center py-3 border-b border-[#1A1A1D]"><span className="text-sm text-[#A1A1A6]">Member Since</span><span className="text-sm text-[#E5E5E7]">{new Date(user?.createdAt || "").toLocaleDateString()}</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
