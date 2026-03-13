import axios, { type AxiosInstance } from "axios";
import { AUTH_ACCESS_TOKEN_KEY } from "./auth-constants";
import { store } from "@/store/store";
import { logout } from "@/store/slices/authSlice";

const API_BASE_URL = "https://library-backend-production-b9cf.up.railway.app";

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Setiap request: ambil token terbaru dari localStorage dan set header Authorization
api.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;
  const headers = config.headers ?? {};
  const token = window.localStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
  if (token) {
    (headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  config.headers = headers;
  return config;
});

// 401: logout (cookie + localStorage + Redux) lalu redirect ke Login
// Kecuali request ke login/register — biarkan halaman login menampilkan error (jangan redirect)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status !== 401 || typeof window === "undefined") {
      return Promise.reject(error);
    }
    const requestUrl = error.config?.url ?? "";
    const isAuthEndpoint =
      typeof requestUrl === "string" &&
      (requestUrl.includes("/api/auth/login") || requestUrl.includes("/api/auth/register"));
    if (isAuthEndpoint) {
      return Promise.reject(error);
    }
    store.dispatch(logout());
    const path = window.location.pathname;
    const loginUrl =
      path && path !== "/login"
        ? `/login?callbackUrl=${encodeURIComponent(path)}`
        : "/login";
    window.location.href = loginUrl;
    return Promise.reject(error);
  }
);

export default api;
