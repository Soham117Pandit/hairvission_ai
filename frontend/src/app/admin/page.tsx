"use client";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Users, Upload, Image, Activity, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router            = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [tab, setTab]     = useState<"overview"|"users">("overview");

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) router.push("/dashboard");
  }, [user, loading]);

  useEffect(() => {
    if (user?.role === "admin") {
      adminApi.getStats().then(r=>setStats(r.data)).catch(console.error);
      adminApi.getUsers().then(r=>setUsers(r.data)).catch(console.error);
    }
  }, [user]);

  const toggleUser = async (id: number) => {
    try {
      await adminApi.toggleUser(id);
      setUsers(p=>p.map(u=>u.id===id?{...u,is_active:!u.is_active}:u));
      toast.success("User status updated");
    } catch { toast.error("Failed"); }
  };

  if (loading || !user) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>;

  const CARDS = [
    { label:"Total Users",    value:stats?.total_users    ?? "—", icon:Users,    color:"text-blue-400"   },
    { label:"Active Users",   value:stats?.active_users   ?? "—", icon:Users,    color:"text-green-400"  },
    { label:"Total Uploads",  value:stats?.total_uploads  ?? "—", icon:Upload,   color:"text-purple-400" },
    { label:"Generated",      value:stats?.total_generated?? "—", icon:Image,    color:"text-brand-400"  },
    { label:"Pending Jobs",   value:stats?.pending_jobs   ?? "—", icon:Activity, color:"text-yellow-400" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Admin Panel</h1>
        <p className="text-white/40 text-sm">System overview and user management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {CARDS.map((c,i)=>(
          <motion.div key={c.label} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}} className="card p-5">
            <c.icon className={`w-5 h-5 ${c.color} mb-2`} />
            <p className="text-2xl font-bold text-white font-display">{c.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{c.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 border-b border-white/5">
        {(["overview","users"] as const).map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize rounded-t-lg transition-colors ${tab===t?"bg-brand-500/15 text-brand-400 border border-b-0 border-brand-500/20":"text-white/40 hover:text-white"}`}>{t}</button>
        ))}
      </div>

      {tab === "users" && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-white/40 text-xs">
                  {["Username","Email","Role","Joined","Status","Toggle"].map(h=>(
                    <th key={h} className="text-left p-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u=>(
                  <tr key={u.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="p-4 font-medium text-white">{u.username}</td>
                    <td className="p-4 text-white/50">{u.email}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.role==="admin"?"bg-purple-500/20 text-purple-400":"bg-white/10 text-white/50"}`}>{u.role}</span>
                    </td>
                    <td className="p-4 text-white/40">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.is_active?"bg-green-500/20 text-green-400":"bg-red-500/20 text-red-400"}`}>{u.is_active?"Active":"Disabled"}</span>
                    </td>
                    <td className="p-4">
                      <button onClick={()=>toggleUser(u.id)} className="text-white/40 hover:text-white transition-colors">
                        {u.is_active ? <ToggleRight className="w-5 h-5 text-green-400" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "overview" && (
        <div className="card p-8 text-center text-white/40">
          <Activity className="w-10 h-10 mx-auto mb-3 text-brand-400" />
          <p className="text-white font-semibold mb-1">System running normally</p>
          <p className="text-sm">All services operational. Use the Users tab to manage accounts.</p>
        </div>
      )}
    </div>
  );
}
