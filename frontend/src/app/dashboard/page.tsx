"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { userApi, uploadApi } from "@/lib/api";
import { motion } from "framer-motion";
import { Upload, Image, Heart, TrendingUp, ArrowRight, Sparkles, Clock } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats]               = useState<any>(null);
  const [recentUploads, setRecentUploads] = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    Promise.all([userApi.getStats(), uploadApi.list(0, 5)])
      .then(([s, u]) => { setStats(s.data); setRecentUploads(u.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const CARDS = [
    { label:"Total Analyses",    value: stats?.total_uploads   ?? 0, icon: Upload,     color:"from-blue-500/20 to-blue-400/10",   iconC:"text-blue-400"   },
    { label:"Generated Previews",value: stats?.total_generated ?? 0, icon: Image,      color:"from-purple-500/20 to-purple-400/10",iconC:"text-purple-400" },
    { label:"Saved Looks",       value: stats?.total_favorites ?? 0, icon: Heart,      color:"from-rose-500/20 to-rose-400/10",   iconC:"text-rose-400"   },
    { label:"Trend Score",       value: "9.2",                       icon: TrendingUp, color:"from-brand-500/20 to-brand-400/10", iconC:"text-brand-400"  },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">
            Welcome back, <span className="gold-text">{user?.full_name?.split(" ")[0] || user?.username}</span> ✨
          </h1>
          <p className="text-white/40 text-sm">Here's your HairVision AI overview</p>
        </div>
        <Link href="/dashboard/upload" className="btn-primary">
          <Upload className="w-4 h-4" /> New Analysis
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {CARDS.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.08 }}
            className={`card p-6 bg-gradient-to-br ${c.color}`}>
            <c.icon className={`w-5 h-5 ${c.iconC} mb-3`} />
            {loading ? <div className="h-8 w-16 shimmer-bg rounded" /> :
              <p className="text-3xl font-bold text-white font-display">{c.value}</p>}
            <p className="text-white/40 text-xs mt-1">{c.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Quick actions */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" /> Quick Actions
          </h2>
          <div className="space-y-2">
            {[
              { href:"/dashboard/upload",   label:"Upload new photos",  desc:"Start a fresh AI analysis", icon: Upload },
              { href:"/dashboard/history",  label:"View past analyses", desc:"Check your history",        icon: Clock  },
              { href:"/dashboard/favorites",label:"Browse saved looks", desc:"Your favourite hairstyles", icon: Heart  },
            ].map(item => (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                <div className="w-9 h-9 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-500/20 transition-colors">
                  <item.icon className="w-4 h-4 text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-white/40">{item.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-brand-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent uploads */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-400" /> Recent Analyses
            </h2>
            <Link href="/dashboard/history" className="text-xs text-brand-400 hover:text-brand-300">View all</Link>
          </div>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-12 shimmer-bg rounded-xl" />)}</div>
          ) : recentUploads.length === 0 ? (
            <div className="text-center py-8">
              <Upload className="w-8 h-8 text-white/20 mx-auto mb-2" />
              <p className="text-white/40 text-sm">No analyses yet</p>
              <Link href="/dashboard/upload" className="text-brand-400 text-xs hover:underline">Start your first →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentUploads.map(u => (
                <Link key={u.id} href={`/dashboard/history/${u.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                  <div className="w-9 h-9 rounded-lg bg-dark-600 flex items-center justify-center">
                    <Image className="w-4 h-4 text-white/30" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{u.session_name || `Analysis #${u.id}`}</p>
                    <p className="text-xs text-white/30">{new Date(u.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    u.status==="completed"  ? "bg-green-500/20 text-green-400"  :
                    u.status==="processing" ? "bg-yellow-500/20 text-yellow-400":
                    u.status==="failed"     ? "bg-red-500/20 text-red-400"      :
                    "bg-white/10 text-white/40"}`}>{u.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
