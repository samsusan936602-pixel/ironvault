import Link from "next/link";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

interface LegalPageProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export function LegalPage({ title, lastUpdated, children }: LegalPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-16">
      <RevealOnScroll>
        <nav className="flex items-center gap-2 text-xs text-[#8E8E93] mb-6">
          <Link href="/" className="hover:text-[#FF6B1A]">Home</Link>
          <span>/</span>
          <span className="text-[#E5E5E7]">{title}</span>
        </nav>
        <h1 className="font-display text-5xl lg:text-6xl mb-3">
          <span className="metal-text">{title}</span>
        </h1>
        <p className="text-xs text-[#8E8E93] uppercase tracking-wider mb-12">Last Updated: {lastUpdated}</p>
        <div className="divider-metal mb-8" />
      </RevealOnScroll>

      <RevealOnScroll delay={0.1}>
        <div className="prose-legal">
          {children}
        </div>
      </RevealOnScroll>

      <div className="divider-metal my-12" />
      <div className="flex flex-wrap gap-4 text-xs">
        <Link href="/legal/privacy-policy" className="text-[#A1A1A6] hover:text-[#FF6B1A]">Privacy Policy</Link>
        <Link href="/legal/terms-of-service" className="text-[#A1A1A6] hover:text-[#FF6B1A]">Terms of Service</Link>
        <Link href="/legal/refund-policy" className="text-[#A1A1A6] hover:text-[#FF6B1A]">Refund Policy</Link>
        <Link href="/legal/shipping-policy" className="text-[#A1A1A6] hover:text-[#FF6B1A]">Shipping Policy</Link>
        <Link href="/legal/cookie-policy" className="text-[#A1A1A6] hover:text-[#FF6B1A]">Cookie Policy</Link>
        <Link href="/legal/accessibility" className="text-[#A1A1A6] hover:text-[#FF6B1A]">Accessibility</Link>
      </div>
    </div>
  );
}
