"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { userApi } from "@/lib/api";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { User, Lock, Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const profileSchema = z.object({
  full_name: z.string().min(1),
  username:  z.string().min(3).max(80).regex(/^[a-zA-Z0-9_]+$/),
});
const pwSchema = z.object({
  old_password:     z.string().min(1),
  new_password:     z.string().min(8),
  confirm_password: z.string(),
}).refine(d=>d.new_password===d.confirm_password,{ message:"Passwords don't match", path:["confirm_password"] });

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [pLoading, setPLoading] = useState(false);
  const [wLoading, setWLoading] = useState(false);

  const pf = useForm({ resolver:zodResolver(profileSchema), defaultValues:{ full_name:user?.full_name||"", username:user?.username||"" } });
  const wf = useForm({ resolver:zodResolver(pwSchema) });

  const onProfile = async (data: any) => {
    setPLoading(true);
    try { await userApi.updateProfile(data); await refreshUser(); toast.success("Profile updated!"); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Update failed"); }
    finally { setPLoading(false); }
  };

  const onPassword = async (data: any) => {
    setWLoading(true);
    try { await userApi.changePassword(data.old_password, data.new_password); wf.reset(); toast.success("Password changed!"); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Failed"); }
    finally { setWLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Account Settings</h1>
        <p className="text-white/40 text-sm">Manage your profile and security</p>
      </div>

      <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="card p-8">
        <h2 className="font-semibold text-white mb-6 flex items-center gap-2"><User className="w-4 h-4 text-brand-400" /> Profile Information</h2>
        <form onSubmit={pf.handleSubmit(onProfile)} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-white/70 mb-1.5 block">Email</label>
            <input value={user?.email} disabled className="input-field opacity-50 cursor-not-allowed" />
          </div>
          {[{name:"full_name",label:"Full Name"},{name:"username",label:"Username"}].map(f=>(
            <div key={f.name}>
              <label className="text-sm font-medium text-white/70 mb-1.5 block">{f.label}</label>
              <input {...pf.register(f.name as any)} className="input-field" />
              {pf.formState.errors[f.name as keyof typeof pf.formState.errors] && (
                <p className="text-red-400 text-xs mt-1">{String(pf.formState.errors[f.name as keyof typeof pf.formState.errors]?.message)}</p>
              )}
            </div>
          ))}
          <button type="submit" disabled={pLoading} className="btn-primary">
            {pLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
          </button>
        </form>
      </motion.div>

      <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.1}} className="card p-8">
        <h2 className="font-semibold text-white mb-6 flex items-center gap-2"><Lock className="w-4 h-4 text-brand-400" /> Change Password</h2>
        <form onSubmit={wf.handleSubmit(onPassword)} className="space-y-4">
          {[
            {name:"old_password",     label:"Current Password"},
            {name:"new_password",     label:"New Password"},
            {name:"confirm_password", label:"Confirm New Password"},
          ].map(f=>(
            <div key={f.name}>
              <label className="text-sm font-medium text-white/70 mb-1.5 block">{f.label}</label>
              <input {...wf.register(f.name as any)} type="password" className="input-field" />
              {wf.formState.errors[f.name as keyof typeof wf.formState.errors] && (
                <p className="text-red-400 text-xs mt-1">{String(wf.formState.errors[f.name as keyof typeof wf.formState.errors]?.message)}</p>
              )}
            </div>
          ))}
          <button type="submit" disabled={wLoading} className="btn-primary">
            {wLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />} Update Password
          </button>
        </form>
      </motion.div>

      <div className="card p-6 text-sm text-white/40 space-y-2">
        <p>Account created: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</p>
        <p>Last login: {user?.last_login_at ? new Date(user.last_login_at).toLocaleString() : "—"}</p>
        <p>Role: <span className="text-brand-400 capitalize">{user?.role}</span></p>
      </div>
    </div>
  );
}
