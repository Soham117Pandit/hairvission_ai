"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Scissors, Loader2, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

const schema = z.object({
  full_name: z.string().min(1, "Name required"),
  email: z.string().email("Invalid email"),
  username: z.string().min(3, "Min 3 chars").max(80).regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers, underscores only"),
  password: z.string().min(8, "Min 8 characters"),
});
type F = z.infer<typeof schema>;

const BENEFITS = [
  "AI face shape detection",
  "Top 10 personalized hairstyles",
  "Scored on suitability & trends",
  "Save & compare your looks",
];

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: F) => {
    setLoading(true);
    try { await registerUser(data); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Registration failed"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-brand-500/8 blur-[120px] pointer-events-none" />
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="hidden md:block">
          <Link href="/" className="inline-flex items-center gap-2 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">HairVision <span className="gold-text">AI</span></span>
          </Link>
          <h2 className="font-display text-4xl font-black text-white mb-4">Discover Your<br /><span className="gold-text">Best Look</span></h2>
          <p className="text-white/50 mb-8 leading-relaxed">Join thousands who've used AI to find their perfect hairstyle. Free forever.</p>
          <ul className="space-y-3">
            {BENEFITS.map(b => (
              <li key={b} className="flex items-center gap-3 text-white/60 text-sm">
                <CheckCircle className="w-4 h-4 text-brand-400 flex-shrink-0" /> {b}
              </li>
            ))}
          </ul>
        </motion.div>
        {/* Right */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="card p-8">
            <h1 className="font-display text-2xl font-bold text-white mb-6">Create free account</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {[
                { name: "full_name", label: "Full Name", type: "text", placeholder: "Your name" },
                { name: "email",     label: "Email",     type: "email", placeholder: "you@example.com" },
                { name: "username",  label: "Username",  type: "text", placeholder: "your_username" },
              ].map(f => (
                <div key={f.name}>
                  <label className="text-sm font-medium text-white/70 mb-1.5 block">{f.label}</label>
                  <input {...register(f.name as any)} type={f.type} placeholder={f.placeholder} className="input-field" />
                  {errors[f.name as keyof typeof errors] && (
                    <p className="text-red-400 text-xs mt-1">{String(errors[f.name as keyof typeof errors]?.message)}</p>
                  )}
                </div>
              ))}
              <div>
                <label className="text-sm font-medium text-white/70 mb-1.5 block">Password</label>
                <div className="relative">
                  <input {...register("password")} type={showPw ? "text" : "password"} placeholder="Min 8 characters" className="input-field pr-12" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2 disabled:opacity-50">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
              </button>
            </form>
            <div className="mt-5 pt-5 border-t border-white/5 text-center text-sm text-white/40">
              Already have an account? <Link href="/auth/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
