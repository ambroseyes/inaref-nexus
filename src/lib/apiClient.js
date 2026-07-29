/// <reference types="vite/client" />
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // envoie/reçoit automatiquement le cookie httpOnly de connexion
});

api.interceptors.response.use(
  (res) => (res.status === 204 ? null : res.data),
  (err) => {
    const data = err.response?.data;
    // Préfère le message d'un champ précis ("Identifiants incorrects.") au message
    // générique ("Données invalides.") quand le backend en fournit un.
    const firstFieldError = data?.errors && Object.values(data.errors)[0]?.[0];

    // Object.assign plutôt que error.status = ... : évite d'ajouter des propriétés
    // non déclarées sur le type Error natif.
    throw Object.assign(new Error(firstFieldError || data?.message || err.message), {
      status: err.response?.status,
      errors: data?.errors,
    });
  },
);

/**
 * Même signature que la version fetch (path, { method, body, headers }) — authApi.js et
 * api.js n'ont rien à changer, seule cette implémentation change.
 *
 * @param {string} path
 * @param {{ method?: string, body?: unknown, headers?: Record<string, string> }} [options]
 * @returns {Promise<any>} déjà désenveloppé par l'intercepteur ci-dessus (plus un AxiosResponse)
 */
export function apiFetch(path, { method = "GET", body, headers } = {}) {
  return api.request({ url: path, method, data: body, headers });
}
