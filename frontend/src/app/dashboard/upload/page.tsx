"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { uploadApi } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, CheckCircle, Loader2, AlertCircle, Camera } from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";

const SLOTS = [
  { key:"front", label:"Front View",  desc:"Look straight at camera",      icon:"👤" },
  { key:"left",  label:"Left Side",   desc:"Turn 90° to your left",        icon:"👈" },
  { key:"right", label:"Right Side",  desc:"Turn 90° to your right",       icon:"👉" },
  { key:"back",  label:"Back View",   desc:"Show back of your head",       icon:"🔄" },
] as const;
type SlotKey = typeof SLOTS[number]["key"];

function DropSlot({ slot, file, onDrop, onRemove }: {
  slot: typeof SLOTS[number]; file: File | null;
  onDrop:(k:SlotKey,f:File[])=>void; onRemove:(k:SlotKey)=>void;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept:{ "image/jpeg":[],"image/png":[],"image/webp":[] },
    maxSize: 10*1024*1024, maxFiles:1,
    onDrop: accepted => { if (accepted.length) onDrop(slot.key, accepted); },
    onDropRejected: () => toast.error("Invalid file. Use JPG/PNG/WEBP under 10MB."),
  });
  const preview = file ? URL.createObjectURL(file) : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-xl">{slot.icon}</span>
        <div>
          <p className="text-sm font-semibold text-white">{slot.label}</p>
          <p className="text-xs text-white/40">{slot.desc}</p>
        </div>
        {file && <CheckCircle className="w-4 h-4 text-green-400 ml-auto" />}
      </div>
      <div {...getRootProps()}
        className={`relative h-44 rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden
          ${isDragActive ? "border-brand-400 bg-brand-500/10"
          : file         ? "border-green-500/40 bg-green-500/5"
          :                "border-white/10 bg-dark-800 hover:border-brand-500/40"}`}>
        <input {...getInputProps()} />
        {preview ? (
          <>
            <Image src={preview} alt={slot.label} fill className="object-cover" />
            <div className="absolute inset-0 bg-black/20" />
            <button onClick={e=>{e.stopPropagation();onRemove(slot.key);}}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-400 transition-colors z-10">
              <X className="w-3.5 h-3.5 text-white" />
            </button>
            <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
              <p className="text-xs text-white">{file!.name.substring(0,20)}</p>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center p-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-1">
              <Camera className="w-5 h-5 text-white/30" />
            </div>
            <p className="text-xs text-white/40">{isDragActive ? "Drop here!" : "Drag & drop or click to browse"}</p>
            <p className="text-xs text-white/20">JPG, PNG, WEBP · Max 10MB</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UploadPage() {
  const router = useRouter();
  const [files, setFiles]           = useState<Record<SlotKey,File|null>>({ front:null,left:null,right:null,back:null });
  const [sessionName, setSessionName] = useState("");
  const [uploading, setUploading]   = useState(false);
  const [progress, setProgress]     = useState(0);

  const handleDrop   = useCallback((key:SlotKey, accepted:File[]) => setFiles(p=>({...p,[key]:accepted[0]})), []);
  const handleRemove = useCallback((key:SlotKey) => setFiles(p=>({...p,[key]:null})), []);
  const allFilled    = Object.values(files).every(Boolean);

  const handleSubmit = async () => {
    if (!allFilled) { toast.error("Please upload all 4 photos"); return; }
    setUploading(true); setProgress(10);
    try {
      const fd = new FormData();
      fd.append("front", files.front!);
      fd.append("left",  files.left!);
      fd.append("right", files.right!);
      fd.append("back",  files.back!);
      if (sessionName) fd.append("session_name", sessionName);
      setProgress(50);
      const { data } = await uploadApi.create(fd);
      setProgress(100);
      toast.success("Uploaded! AI analysis starting...");
      router.push(`/dashboard/history/${data.id}`);
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || "Upload failed");
      setProgress(0);
    } finally { setUploading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">New AI Analysis</h1>
        <p className="text-white/40">Upload 4 photos for a complete hairstyle recommendation</p>
      </div>

      <div className="card p-5 bg-brand-500/5 border-brand-500/20">
        <p className="text-sm font-semibold text-brand-400 mb-2">📸 Tips for Best Results</p>
        <div className="grid sm:grid-cols-2 gap-1.5 text-xs text-white/50">
          {["Good natural lighting","Hair in natural state","Plain background preferred","No hats or head coverings","Face clearly visible in front view","Photos under 10MB each"].map(t=><span key={t}>• {t}</span>)}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-white/70 mb-1.5 block">Session Name (optional)</label>
        <input value={sessionName} onChange={e=>setSessionName(e.target.value)} placeholder="e.g. Summer 2025 look" className="input-field max-w-sm" />
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {SLOTS.map(slot=>(
          <DropSlot key={slot.key} slot={slot} file={files[slot.key]} onDrop={handleDrop} onRemove={handleRemove} />
        ))}
      </div>

      <AnimatePresence>
        {uploading && (
          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="card p-4">
            <div className="flex items-center gap-3 mb-3">
              <Loader2 className="w-4 h-4 text-brand-400 animate-spin" />
              <span className="text-sm text-white/70">Uploading photos...</span>
            </div>
            <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full"
                animate={{ width:`${progress}%` }} transition={{ duration:0.5 }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4">
        <button onClick={handleSubmit} disabled={!allFilled||uploading}
          className="btn-primary px-10 py-3.5 disabled:opacity-40 disabled:cursor-not-allowed">
          {uploading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
            : <><Upload className="w-4 h-4" /> Analyse My Hair</>}
        </button>
        {!allFilled && (
          <p className="text-sm text-white/30 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            {Object.values(files).filter(Boolean).length}/4 photos uploaded
          </p>
        )}
      </div>
    </div>
  );
}
