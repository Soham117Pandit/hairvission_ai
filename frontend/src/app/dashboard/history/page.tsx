"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { uploadApi } from "@/lib/api";
import { motion } from "framer-motion";
import { Clock, CheckCircle, Loader2, XCircle, ChevronRight, Upload } from "lucide-react";

const STATUS: Record<string,{icon:any;color:string;bg:string}> = {
  completed:  { icon:CheckCircle, color:"text-green-400",  bg:"bg-green-500/10"  },
  processing: { icon:Loader2,     color:"text-yellow-400", bg:"bg-yellow-500/10" },
  pending:    { icon:Clock,       color:"text-blue-400",   bg:"bg-blue-500/10"   },
  failed:     { icon:XCircle,     color:"text-red-400",    bg:"bg-red-500/10"    },
};

export default function HistoryPage() {
  const [uploads, setUploads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    uploadApi.list(0, 50).then(r=>setUploads(r.data)).catch(console.error).finally(()=>setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-4 max-w-4xl">
      <div className="h-8 w-48 shimmer-bg rounded" />
      {[1,2,3].map(i=><div key={i} className="h-20 shimmer-bg rounded-2xl" />)}
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Analysis History</h1>
          <p className="text-white/40 text-sm">{uploads.length} total analyses</p>
        </div>
        <Link href="/dashboard/upload" className="btn-primary"><Upload className="w-4 h-4" /> New Analysis</Link>
      </div>

      {uploads.length === 0 ? (
        <div className="card p-16 text-center">
          <Clock className="w-12 h-12 text-white/10 mx-auto mb-3" />
          <h3 className="font-semibold text-white mb-2">No analyses yet</h3>
          <p className="text-white/40 text-sm mb-4">Upload your photos to get AI hairstyle recommendations</p>
          <Link href="/dashboard/upload" className="btn-primary inline-flex">Start First Analysis</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {uploads.map((u,i) => {
            const st = STATUS[u.status] || STATUS.pending;
            const Icon = st.icon;
            return (
              <motion.div key={u.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}>
                <Link href={`/dashboard/history/${u.id}`}
                  className="flex items-center gap-5 p-5 card hover:border-brand-500/20 transition-all group">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${st.bg}`}>
                    <Icon className={`w-5 h-5 ${st.color} ${u.status==="processing"?"animate-spin":""}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white mb-0.5">{u.session_name || `Analysis #${u.id}`}</p>
                    <p className="text-xs text-white/40">{new Date(u.created_at).toLocaleDateString("en-IN",{weekday:"short",year:"numeric",month:"short",day:"numeric"})}</p>
                  </div>
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${st.bg} ${st.color}`}>{u.status}</span>
                  <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-brand-400 transition-colors" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
