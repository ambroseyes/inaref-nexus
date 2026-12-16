import React from "react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { I18nProvider } from "@/i18n/I18nContext";

/** Rend un composant dans les fournisseurs de l'application (langue française fixée pour des textes stables). */
export function withProviders(ui) {
  localStorage.setItem("inaref_lang", "fr");
  return <I18nProvider><MemoryRouter>{ui}</MemoryRouter></I18nProvider>;
}

/** Remplace `window.location` pour observer les redirections dures (`window.location.href = ...`). */
export function stubLocation() {
  const location = { href: "/admin/login" };
  vi.stubGlobal("location", location);
  return location;
}

/** Erreur telle que la fabrique apiClient.js (status + errors par champ). */
export function apiError(message, { status = 422, errors } = {}) {
  return Object.assign(new Error(message), { status, errors });
}

export const TEST_SECRET = "JBSWY3DPEHPK3PXP"; // clé d'exemple RFC, sans valeur
export const TEST_OTPAUTH = `otpauth://totp/INAREF%20Nexus:admin%40example.com?secret=${TEST_SECRET}&issuer=INAREF%20Nexus`;
export const TEST_RECOVERY_CODES = ["ABCD-EFGH-JKLM-NPQR", "STUV-WXYZ-2345-6789"];
