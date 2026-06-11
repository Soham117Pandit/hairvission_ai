"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { uploadApi, userApi } from "@/lib/api";
import { motion } from "framer-motion";
import { Loader2, CheckCircle, XCircle, Heart, Download, ChevronLeft, Star, Scissors, Brain, Layers } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

const SHAPE_DESC: Record<string,string> = {
  oval:"Balanced proportions — suits almost every hairstyle.",
  round:"Equal width and length — add height on top.",
  square:"Strong jaw — softer styles work best.",
  rectangle:"Longer face — add volume to sides.",
  diamond:"Widest at cheekbones — balance top and jaw.",
  heart:"Wider forehead — keep top shorter.",
};

export default function AnalysisDetailPage() {
  const { id } = useParams();
  const [data, setData]       = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [polling, setPolling] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const r = await uploadApi.get(Number(id));
      setData(r.data);
      return r.data.upload?.status;
    } catch (e) { console.error(e); }
  }, [id]);

  useEffect(() => {
    fetchData().then(status => {
      setLoading(false);
      if (status === "pending" || status === "processing") {
        setPolling(true);
        const iv = setInterval(async () => {
          const s = await fetchData();
          if (s === "completed" || s === "failed") { clearInterval(iv); setPolling(false); }
        }, 4000);
        return () => clearInterval(iv);
      }
    });
  }, [fetchData]);

  const toggleFav = async (imgId: number) => {
    try {
      if (favorites.has(imgId)) {
        await userApi.removeFavorite(imgId);
        setFavorites(p=>{ const n=new Set(p); n.delete(imgId); return n; });
        toast.success("Removed from favourites");
      } else {
        await userApi.addFavorite(imgId);
        setFavorites(p=>new Set(p).add(imgId));
        toast.success("Saved to favourites!");
      }
    } catch { toast.error("Failed to update favourites"); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>;
  if (!data) return <div className="card p-12 text-center"><XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" /><h2 className="text-white font-semibold">Analysis not found</h2></div>;

  const { upload: up, face_analysis: fa, hair_analysis: ha, recommendations: recs, generated_images: imgs } = data;
  const isProcessing = up.status === "pending" || up.status === "processing";

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <Link href="/dashboard/history" className="inline-flex items-center gap-1.5 text-white/40 hover:text-white text-sm mb-4 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to History
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-1">{up.session_name || `Analysis #${up.id}`}</h1>
            <p className="text-white/40 text-sm">{new Date(up.created_at).toLocaleString()}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            up.status==="completed" ? "bg-green-500/20 text-green-400" :
            isProcessing            ? "bg-yellow-500/20 text-yellow-400":
            "bg-red-500/20 text-red-400"}`}>{up.status}</span>
        </div>
      </div>

      {isProcessing && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="card p-8 text-center border-brand-500/20">
          <Loader2 className="w-10 h-10 text-brand-400 animate-spin mx-auto mb-3" />
          <h3 className="font-semibold text-white mb-1">AI is analysing your photos…</h3>
          <p className="text-white/40 text-sm">This takes 30–60 seconds. Page updates automatically.</p>
          <div className="mt-4 h-1.5 bg-dark-600 rounded-full overflow-hidden max-w-xs mx-auto">
            <div className="h-full bg-brand-400 rounded-full animate-pulse w-2/3" />
          </div>
        </motion.div>
      )}

      {fa && ha && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><Brain className="w-4 h-4 text-blue-400" /> Face Analysis</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-dark-700/50">
                <span className="text-sm text-white/60">Face Shape</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white capitalize">{fa.face_shape}</span>
                  <span className="text-xs text-brand-400">{Math.round(fa.face_shape_conf*100)}%</span>
                </div>
              </div>
              {SHAPE_DESC[fa.face_shape] && <p className="text-xs text-white/40 px-1">{SHAPE_DESC[fa.face_shape]}</p>}
              {[
                ["Beard",      fa.has_beard ? `Yes (${fa.beard_density})` : "No"],
                ["Glasses",    fa.has_glasses ? "Yes" : "No"],
                ["Skin Tone",  fa.skin_tone || "—"],
                ["Age Est.",   fa.age_estimate ? `~${fa.age_estimate} yrs` : "—"],
              ].map(([l,v]) => (
                <div key={l} className="flex justify-between text-sm px-1">
                  <span className="text-white/50">{l}</span>
                  <span className="text-white capitalize">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><Layers className="w-4 h-4 text-purple-400" /> Hair Analysis</h2>
            <div className="space-y-3">
              {[
                ["Density",   ha.density],
                ["Texture",   ha.texture],
                ["Thickness", ha.thickness],
                ["Length",    ha.hair_length],
                ["Hairline",  ha.hairline_type],
                ["Color",     ha.hair_color],
              ].map(([l,v]) => (
                <div key={l} className="flex justify-between text-sm px-1">
                  <span className="text-white/50">{l}</span>
                  <span className="text-white capitalize">{(v||"—").replace("_"," ")}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm px-1">
                <span className="text-white/50">Confidence</span>
                <span className="text-brand-400 font-medium">{Math.round(ha.confidence*100)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {recs && recs.length > 0 && (
        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Scissors className="w-5 h-5 text-brand-400" /> Top Hairstyle Recommendations
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {recs.map((rec: any) => (
              <motion.div key={rec.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:rec.rank*0.04}}
                className={`card p-5 ${rec.rank===1?"border-brand-500/30 bg-brand-500/5":""}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      {rec.rank===1 && <Star className="w-3.5 h-3.5 fill-brand-400 text-brand-400" />}
                      <span className="text-xs text-white/30">#{rec.rank}</span>
                    </div>
                    <h3 className="font-semibold text-white">{rec.hairstyle_name}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-brand-400">{rec.overall_score}</p>
                    <p className="text-xs text-white/30">/ 10</p>
                  </div>
                </div>
                <p className="text-xs text-white/50 mb-3 leading-relaxed">{rec.description}</p>
                <div className="grid grid-cols-3 gap-2">
                  {[["Suits You",rec.suitability_score],["Maintenance",rec.maintenance_score],["Trend",rec.trend_score]].map(([l,v])=>(
                    <div key={l} className="bg-dark-700/50 rounded-lg p-2 text-center">
                      <p className="text-sm font-bold text-white">{v}</p>
                      <p className="text-xs text-white/30">{l}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {imgs && imgs.length > 0 && (
        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">AI Hairstyle Previews</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {imgs.map((img: any) => (
              <motion.div key={img.id} initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} className="card overflow-hidden group">
                <div className="relative aspect-square">
                  {img.image_url ? (
                    <Image src={img.image_url} alt={img.hairstyle_name} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full bg-dark-700 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white/20 animate-spin" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
                    <div className="flex gap-2">
                      <button onClick={()=>toggleFav(img.id)}
                        className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${favorites.has(img.id)?"bg-rose-500 text-white":"bg-white/10 text-white hover:bg-rose-500/20"}`}>
                        <Heart className={`w-3 h-3 ${favorites.has(img.id)?"fill-current":""}`} /> Save
                      </button>
                      {img.image_url && (
                        <a href={img.image_url} download target="_blank" rel="noreferrer"
                          className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-white">{img.hairstyle_name}</p>
                  <p className="text-xs text-white/30 mt-0.5">{img.generation_time ? `${img.generation_time}s` : img.status}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
