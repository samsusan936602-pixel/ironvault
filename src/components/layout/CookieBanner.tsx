"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("ironvault-cookie-consent");
    if (!consent) {
      setTimeout(() => setShow(true), 1500);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("ironvault-cookie-consent", "accepted");
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem("ironvault-cookie-consent", "declined");
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-0 left-0 right-0 z-[80] glass border-t border-[#2C2C2E] p-4"
        >
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#A1A1A6] flex-1">
              We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.{" "}
              <Link href="/legal/cookie-policy" className="text-[#FF6B1A] link-underline">Read Cookie Policy</Link>
            </p>
            <div className="flex gap-3 flex-shrink-0">
              <button onClick={handleDecline} className="btn-industrial border border-[#3A3A3C] text-[#A1A1A6] hover:text-[#E5E5E7] px-6 py-2 rounded-sm text-xs uppercase tracking-wider">
                Decline
              </button>
              <button onClick={handleAccept} className="btn-industrial bg-[#FF6B1A] text-white hover:bg-[#E55A0F] px-6 py-2 rounded-sm text-xs uppercase tracking-wider glow-cta">
                Accept All
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
