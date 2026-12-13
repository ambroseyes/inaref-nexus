import { apiFetch } from "@/lib/apiClient";

export const login = (email, password) => apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
export const me = () => apiFetch("/api/auth/me");
export const logout = () => apiFetch("/api/auth/logout", { method: "POST" });
export const forgotPassword = (email) => apiFetch("/api/auth/forgot-password", { method: "POST", body: { email } });
export const resetPassword = (token, password) => apiFetch("/api/auth/reset-password", { method: "POST", body: { token, password } });

/** Bornes du mot de passe — à garder alignées sur backend/src/modules/auth/auth.validation.ts (min 12, max 128). */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;
