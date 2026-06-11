"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import Cookies from "js-cookie";
import { authApi } from "@/lib/api";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface User {
  id: number; uuid: string; email: string; username: string;
  full_name?: string; avatar_url?: string; role: string;
  is_active: boolean; is_verified: boolean; created_at: string; last_login_at?: string;
}

interface AuthCtx {
  user: User | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (d: { email:string; username:string; password:string; full_name?:string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = async () => {
    try {
      const token = Cookies.get("access_token");
      if (!token) { setLoading(false); return; }
      const { data } = await authApi.me();
      setUser(data);
    } catch {
      Cookies.remove("access_token"); Cookies.remove("refresh_token");
      setUser(null);
    } finally { setLoading(false); }
  };

  useEffect(() => { refreshUser(); }, []);

  const login = async (email: string, password: string) => {
    const { data } = await authApi.login(email, password);
    Cookies.set("access_token",  data.access_token,  { expires: 1,  sameSite: "lax" });
    Cookies.set("refresh_token", data.refresh_token, { expires: 30, sameSite: "lax" });
    await refreshUser();
    toast.success("Welcome back!");
    router.push("/dashboard");
  };

  const register = async (formData: any) => {
    await authApi.register(formData);
    toast.success("Account created! Please log in.");
    router.push("/auth/login");
  };

  const logout = () => {
    Cookies.remove("access_token"); Cookies.remove("refresh_token");
    setUser(null);
    toast.success("Logged out");
    router.push("/");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
