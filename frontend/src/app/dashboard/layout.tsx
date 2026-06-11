"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LayoutDashboard, Upload, History, Image, Heart, Settings, LogOut, Scissors, ChevronRight, User } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

const NAV = [
  { href: "/dashboard",            icon: LayoutDashboard, label: "Overview"     },
  { href: "/dashboard/upload",     icon: Upload,          label: "New Analysis" },
  { href: "/dashboard/history",    icon: History,         label: "History"      },
  { href: "/dashboard/favorites",  icon: Heart,           label: "Saved"        },
  { href: "/dashboard/generated",  icon: Image,           label: "Generated"    },
  { href: "/dashboard/settings",   icon: Settings,        label: "Settings"     },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/auth/login");
  }, [user, loading]);

  if (loading) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 flex flex-col fixed h-full z-40 bg-dark-900">
        <div className="p-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-white">HairVision <span className="gold-text">AI</span></span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(item => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={clsx("flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  active ? "bg-brand-500/15 text-brand-400 border border-brand-500/20"
                         : "text-white/50 hover:text-white hover:bg-white/5")}>
                <item.icon className={clsx("w-4 h-4", active ? "text-brand-400" : "text-white/40 group-hover:text-white/70")} />
                {item.label}
                {active && <ChevronRight className="w-3 h-3 ml-auto text-brand-400" />}
              </Link>
            );
          })}
          {user.role === "admin" && (
            <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-purple-400 hover:bg-purple-500/10 transition-all">
              <LayoutDashboard className="w-4 h-4" /> Admin Panel
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-dark-700/50 mb-2">
            <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-brand-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.full_name || user.username}</p>
              <p className="text-xs text-white/40 truncate">{user.email}</p>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-8">
          {children}
        </motion.div>
      </main>
    </div>
  );
}
