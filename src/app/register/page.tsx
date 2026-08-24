"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/components/ui/Toast";
import { Mail, Lock, User, ChevronRight, Check } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const passwordStrength = formData.password.length >= 8 ? formData.password.length >= 12 ? 3 : 2 : formData.password.length > 0 ? 1 : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) { showToast("Please fill in all fields", "error"); return; }
    if (formData.password !== formData.confirm) { showToast("Passwords do not match", "error"); return; }
    if (formData.password.length < 8) { showToast("Password must be at least 8 characters", "error"); return; }
    setLoading(true);
    setTimeout(() => {
      login({ id: "user-1", email: formData.email, firstName: formData.firstName, lastName: formData.lastName, createdAt: new Date().toISOString() }, "demo-token");
      showToast("Account created successfully!");
      router.push("/account");
    }, 800);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="card-industrial p-8 rounded-sm">
          <div className="text-center mb-8">
            <Link href="/" className="font-display text-3xl tracking-wider text-[#E5E5E7] hover:text-[#FF6B1A] transition-colors inline-block">IRON<span className="text-[#FF6B1A]">VAULT</span></Link>
            <h1 className="font-display text-3xl text-[#E5E5E7] mt-4 mb-2">JOIN THE VAULT</h1>
            <p className="text-xs text-[#A1A1A6]">Create your rider account</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} icon={<User size={16} />} />
              <Input label="Last Name" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
            </div>
            <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="you@example.com" icon={<Mail size={16} />} />
            <Input label="Password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder="••••••••" icon={<Lock size={16} />} />
            {passwordStrength > 0 && (
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= passwordStrength ? (passwordStrength === 1 ? "bg-[#D32F2F]" : passwordStrength === 2 ? "bg-[#FFC107]" : "bg-[#4CAF50]") : "bg-[#2C2C2E]"}`} />
                ))}
              </div>
            )}
            <Input label="Confirm Password" type="password" value={formData.confirm} onChange={(e) => setFormData({ ...formData, confirm: e.target.value })} placeholder="••••••••" icon={<Lock size={16} />} />
            <label className="flex items-start gap-2 text-xs text-[#A1A1A6]">
              <input type="checkbox" className="accent-[#FF6B1A] mt-0.5" required />
              <span>I agree to the <Link href="/legal/terms-of-service" className="text-[#FF6B1A] link-underline">Terms of Service</Link> and <Link href="/legal/privacy-policy" className="text-[#FF6B1A] link-underline">Privacy Policy</Link></span>
            </label>
            <Button type="submit" fullWidth size="lg" className="glow-cta" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"} {!loading && <ChevronRight size={18} />}
            </Button>
          </form>
          <p className="text-center text-xs text-[#A1A1A6] mt-6">Already have an account? <Link href="/login" className="text-[#FF6B1A] link-underline">Sign in</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
