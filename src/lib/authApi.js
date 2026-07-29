import { apiFetch } from "@/lib/apiClient";

export const login = (email, password) => apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
export const me = () => apiFetch("/api/auth/me");
export const logout = () => apiFetch("/api/auth/logout", { method: "POST" });
