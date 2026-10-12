import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartHydration } from "@/components/cart/CartHydration";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "IRONVAULT — Motorcycle Lifestyle & Rider Gear",
  description: "Premium motorcycle lifestyle gear, rider essentials, storage solutions, and gifts for riders. Built for the road. Forged for the ride.",
  keywords: ["gift for motorcycle rider", "motorcycle gear", "rider essentials", "motorcycle storage", "saddle bag", "tank bag", "helmet hanger"],
  metadataBase: new URL("https://veltisnova.com"),
  openGraph: {
    title: "IRONVAULT — Motorcycle Lifestyle & Rider Gear",
    description: "Premium motorcycle lifestyle gear, rider essentials, storage solutions, and gifts for riders.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0A0A0A] text-[#E5E5E7]">
        <ToastProvider>
          <CartHydration />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <CookieBanner />
        </ToastProvider>
      </body>
    </html>
  );
}
