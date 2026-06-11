"use client";
import { useEffect, useState } from "react";
import { userApi } from "@/lib/api";
import { Heart, Trash2, Download } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    userApi.getFavorites().then(r=>setFavorites(r.data)).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const remove = async (id: number) => {
    try { await userApi.removeFavorite(id); setFavorites(p=>p.filter(f=>f.id!==id)); toast.success("Removed"); }
    catch { toast.error("Failed"); }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Saved Looks</h1>
        <p className="text-white/40 text-sm">{favorites.length} saved hairstyle previews</p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i=><div key={i} className="aspect-square shimmer-bg rounded-2xl" />)}
        </div>
      ) : favorites.length === 0 ? (
        <div className="card p-16 text-center">
          <Heart className="w-12 h-12 text-white/10 mx-auto mb-3" />
          <h3 className="font-semibold text-white mb-2">No saved looks yet</h3>
          <p className="text-white/40 text-sm">Heart images in your analysis results to save them here</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {favorites.map(f=>(
            <div key={f.id} className="card overflow-hidden group">
              <div className="relative aspect-square">
                <Image src={f.image_url} alt={f.hairstyle_name} fill className="object-cover"
                  onError={(e)=>{(e.target as any).style.display="none";}} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
                  <div className="flex gap-2">
                    <button onClick={()=>remove(f.id)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs bg-red-500/80 text-white hover:bg-red-500 transition-colors">
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                    <a href={f.image_url} download target="_blank" rel="noreferrer"
                      className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-white">{f.hairstyle_name}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
