"use client";
import { useState } from "react";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { motion } from "framer-motion";
import { Scissors, Loader2, ArrowLeft, Mail } from "lucide-react";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || "Failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full bg-brand-500/8 blur-[100px] pointer-events-none" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center">
              <Scissors className="w-5 h-5 text-white" />
            </div>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Forgot Password</h1>
          <p className="text-white/40 text-sm">Enter your email to receive a reset link</p>
        </div>
        <div className="card p-8">
          {sent ? (
            <div className="text-center py-4">
              <Mail className="w-12 h-12 text-brand-400 mx-auto mb-4" />
              <h3 className="font-semibold text-white mb-2">Check your email</h3>
              <p className="text-white/50 text-sm mb-6">If that email exists, a reset link has been sent.</p>
              <Link href="/auth/login" className="btn-primary">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-white/70 mb-1.5 block">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com" className="input-field" required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Reset Link"}
              </button>
            </form>
          )}
          <div className="mt-5 pt-5 border-t border-white/5 text-center">
            <Link href="/auth/login" className="inline-flex items-center gap-1.5 text-white/40 hover:text-white text-sm transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
