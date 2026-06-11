"use client";
import { useEffect, useState } from "react";
import { uploadApi } from "@/lib/api";
import { ImageIcon, Loader2, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function GeneratedPage() {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    uploadApi.list(0, 50).then(async r => {
      const all: any[] = [];
      for (const u of r.data) {
        if (u.status === "completed") {
          try {
            const d = await uploadApi.get(u.id);
            all.push(...(d.data.generated_images || []));
          } catch {}
        }
      }
      setImages(all);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Generated Previews</h1>
        <p className="text-white/40 text-sm">{images.length} AI-generated hairstyle previews</p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i=><div key={i} className="aspect-square shimmer-bg rounded-2xl" />)}
        </div>
      ) : images.length === 0 ? (
        <div className="card p-16 text-center">
          <ImageIcon className="w-12 h-12 text-white/10 mx-auto mb-3" />
          <h3 className="font-semibold text-white mb-2">No previews yet</h3>
          <p className="text-white/40 text-sm mb-4">Complete an analysis to see hairstyle previews here</p>
          <Link href="/dashboard/upload" className="btn-primary inline-flex">New Analysis</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {images.map(img=>(
            <div key={img.id} className="card overflow-hidden group">
              <div className="relative aspect-square">
                {img.image_url ? (
                  <Image src={img.image_url} alt={img.hairstyle_name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-dark-700 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0">
                  {img.image_url && (
                    <a href={img.image_url} download target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs bg-white/10 text-white hover:bg-white/20 transition-colors">
                      <Download className="w-3 h-3" /> Download
                    </a>
                  )}
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-white">{img.hairstyle_name}</p>
                <p className="text-xs text-white/30">{img.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
