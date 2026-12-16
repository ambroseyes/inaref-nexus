import { apiFetch } from "@/lib/apiClient";

export const login = (email, password) => apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
export const me = () => apiFetch("/api/auth/me");
export const logout = () => apiFetch("/api/auth/logout", { method: "POST" });
export const forgotPassword = (email) => apiFetch("/api/auth/forgot-password", { method: "POST", body: { email } });
export const resetPassword = (token, password) => apiFetch("/api/auth/reset-password", { method: "POST", body: { token, password } });

// Double authentification (TOTP). `challenge` vient de la réponse du login ; il prouve que le mot de passe a été validé.
export const mfaVerify = (challenge, factor) => apiFetch("/api/auth/mfa/verify", { method: "POST", body: { challenge, ...factor } });
export const mfaSetup = (challenge) => apiFetch("/api/auth/mfa/setup", { method: "POST", body: challenge ? { challenge } : {} });
export const mfaEnable = (code, challenge) => apiFetch("/api/auth/mfa/enable", { method: "POST", body: challenge ? { challenge, code } : { code } });
export const mfaDisable = (password, factor) => apiFetch("/api/auth/mfa/disable", { method: "POST", body: { password, ...factor } });
export const mfaRegenerateRecoveryCodes = (code) => apiFetch("/api/auth/mfa/recovery-codes", { method: "POST", body: { code } });

/** Bornes du mot de passe — à garder alignées sur backend/src/modules/auth/auth.validation.ts (min 12, max 128). */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;
