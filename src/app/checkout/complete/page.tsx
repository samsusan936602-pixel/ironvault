import Link from 'next/link';
export default function CompletePage() {
  return <div className="text-center p-16"><h1 className="font-display text-4xl mb-6">Check your order status</h1><p className="mb-6">Return to checkout to view your verified payment status.</p><Link className="text-[#FF6B1A] underline" href="/checkout">View order status</Link></div>;
}
