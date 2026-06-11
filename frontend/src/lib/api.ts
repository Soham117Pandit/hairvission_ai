import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const orig = error.config;
    if (error.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      const refresh = Cookies.get("refresh_token");
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refresh_token: refresh });
          Cookies.set("access_token", data.access_token, { expires: 1, sameSite: "lax" });
          orig.headers.Authorization = `Bearer ${data.access_token}`;
          return api(orig);
        } catch {
          Cookies.remove("access_token"); Cookies.remove("refresh_token");
          if (typeof window !== "undefined") window.location.href = "/auth/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (d: { email:string; username:string; password:string; full_name?:string }) => api.post("/auth/register", d),
  login:    (email:string, password:string) => api.post("/auth/login", { email, password }),
  logout:   () => api.post("/auth/logout"),
  me:       () => api.get("/auth/me"),
  forgotPassword: (email:string) => api.post("/auth/forgot-password", { email }),
  resetPassword:  (token:string, new_password:string) => api.post("/auth/reset-password", { token, new_password }),
  googleLogin: () => api.get("/auth/google"),
};

export const uploadApi = {
  create: (fd: FormData) => api.post("/uploads/", fd, { headers: { "Content-Type": "multipart/form-data" } }),
  list:   (skip=0, limit=20) => api.get(`/uploads/?skip=${skip}&limit=${limit}`),
  get:    (id: number) => api.get(`/uploads/${id}`),
  delete: (id: number) => api.delete(`/uploads/${id}`),
};

export const userApi = {
  getProfile:     () => api.get("/users/me"),
  updateProfile:  (d: { full_name?:string; username?:string }) => api.put("/users/me", d),
  changePassword: (old_password:string, new_password:string) => api.post("/users/me/change-password", { old_password, new_password }),
  getStats:       () => api.get("/users/me/stats"),
  getFavorites:   () => api.get("/users/me/favorites"),
  addFavorite:    (id:number) => api.post(`/users/me/favorites/${id}`),
  removeFavorite: (id:number) => api.delete(`/users/me/favorites/${id}`),
};

export const adminApi = {
  getStats:   () => api.get("/admin/stats"),
  getUsers:   (skip=0,limit=50) => api.get(`/admin/users?skip=${skip}&limit=${limit}`),
  toggleUser: (id:number) => api.put(`/admin/users/${id}/toggle-active`),
  getUploads: () => api.get("/admin/uploads"),
};

export default api;
export { API_URL };
