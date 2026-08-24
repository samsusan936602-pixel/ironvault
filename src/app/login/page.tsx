"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/components/ui/Toast";
import { Mail, Lock, ChevronRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast("Please fill in all fields", "error");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      login({ id: "user-1", email, firstName: "Rider", lastName: "User", createdAt: new Date().toISOString() }, "demo-token");
      showToast("Welcome back!");
      router.push("/account");
    }, 800);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="card-industrial p-8 rounded-sm">
          <div className="text-center mb-8">
            <Link href="/" className="font-display text-3xl tracking-wider text-[#E5E5E7] hover:text-[#FF6B1A] transition-colors inline-block">IRON<span className="text-[#FF6B1A]">VAULT</span></Link>
            <h1 className="font-display text-3xl text-[#E5E5E7] mt-4 mb-2">WELCOME BACK</h1>
            <p className="text-xs text-[#A1A1A6]">Sign in to your account</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" icon={<Mail size={16} />} />
            <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" icon={<Lock size={16} />} />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-[#A1A1A6]"><input type="checkbox" className="accent-[#FF6B1A]" /> Remember me</label>
              <Link href="/login" className="text-xs text-[#FF6B1A] link-underline">Forgot password?</Link>
            </div>
            <Button type="submit" fullWidth size="lg" className="glow-cta" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"} {!loading && <ChevronRight size={18} />}
            </Button>
          </form>
          <div className="my-6 flex items-center gap-3"><div className="flex-1 h-px bg-[#2C2C2E]" /><span className="text-xs text-[#8E8E93]">OR</span><div className="flex-1 h-px bg-[#2C2C2E]" /></div>
          <div className="space-y-3">
            <button className="w-full py-3 border border-[#2C2C2E] rounded-sm text-sm text-[#A1A1A6] hover:border-[#FF6B1A] hover:text-[#E5E5E7] transition-all flex items-center justify-center gap-2">Continue with Google</button>
            <button className="w-full py-3 border border-[#2C2C2E] rounded-sm text-sm text-[#A1A1A6] hover:border-[#FF6B1A] hover:text-[#E5E5E7] transition-all flex items-center justify-center gap-2">Continue with Apple</button>
          </div>
          <p className="text-center text-xs text-[#A1A1A6] mt-6">Don't have an account? <Link href="/register" className="text-[#FF6B1A] link-underline">Sign up</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
