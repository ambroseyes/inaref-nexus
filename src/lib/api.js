/**
 * Unified API client for the frontend.
 * Talks to the Node/Express backend (src/lib/apiClient.js). Fields are converted between the
 * backend's camelCase and the snake_case the UI expects (src/lib/mappers.js).
 */
import { apiFetch } from "@/lib/apiClient";
import { mapService, mapTherapist, toTherapistInput, mapAppointment, toAppointmentInput, mapArticle, toArticleInput } from "@/lib/mappers";

// ── Public ────────────────────────────────────────────────────────────────────

export const getServices = () => apiFetch("/api/services").then((data) => data.map(mapService));
export const getService = (id) => apiFetch(`/api/services/${encodeURIComponent(id)}`).then(mapService);
export const getTherapists = () => apiFetch("/api/therapists").then((data) => data.map(mapTherapist));
export const getArticles = () => apiFetch("/api/articles").then((data) => data.map(mapArticle));
export const getArticle = (id) => apiFetch(`/api/articles/${id}`).then(mapArticle);

/** Renvoie l'accusé public { reference, status } : le serveur ne renvoie jamais les données du patient. */
export const insertAppointment = (data) =>
  apiFetch("/api/appointments", { method: "POST", body: toAppointmentInput(data) });
/** Formulaire de contact : enregistre la demande côté serveur (fiche contact + demande entrante). */
export const insertContact = ({ name, email, phone, subject, message, website }) =>
  apiFetch("/api/contact-requests", { method: "POST", body: { name, email, phone, subject, message, website } });
export const insertNewsletter = (email, website) => apiFetch("/api/newsletter", { method: "POST", body: { email, website } });

/** Désinscription publique : le jeton signé vient du lien de l'e-mail ; l'adresse n'est jamais envoyée. */
export const unsubscribeNewsletter = (token) => apiFetch("/api/newsletter/unsubscribe", { method: "POST", body: { token } });

// ── Admin ─────────────────────────────────────────────────────────────────────

export const adminGetAppointments = (filters = {}) => {
  const qs = filters.status ? `?status=${encodeURIComponent(filters.status)}` : "";
  return apiFetch(`/api/admin/appointments${qs}`).then((data) => data.map(mapAppointment));
};
export const adminGetArticles = () => apiFetch("/api/admin/articles").then((data) => data.map(mapArticle));

// Le backend n'accepte que `status` en écriture admin sur un rendez-vous (voir cahier des
// charges) — les autres `fields` éventuels sont ignorés plutôt que silencieusement acceptés.
export const adminUpdateAppointment = (id, { status }) =>
  apiFetch(`/api/admin/appointments/${id}`, { method: "PATCH", body: { status } }).then(mapAppointment);

export const adminCreateArticle = (data) =>
  apiFetch("/api/admin/articles", { method: "POST", body: toArticleInput(data) }).then(mapArticle);
export const adminUpdateArticle = (id, data) =>
  apiFetch(`/api/admin/articles/${id}`, { method: "PUT", body: toArticleInput(data) }).then(mapArticle);
export const adminDeleteArticle = (id) => apiFetch(`/api/admin/articles/${id}`, { method: "DELETE" });

// Catégories de l'interface (libellés français) -> paramètre `category` du backend. "Tous" : aucun filtre.
const SEARCH_CATEGORY_PARAM = { Services: "services", "Médecins": "therapists", Articles: "articles" };

/**
 * Recherche globale publique (GET /api/search). Rejette en cas d'erreur réseau/serveur/limite de débit
 * (error.status = 429 quand trop de requêtes) : l'appelant doit afficher l'erreur, jamais la taire.
 */
export const searchAll = (query, category) => {
  const params = new URLSearchParams({ q: query.trim() });
  const categoryParam = SEARCH_CATEGORY_PARAM[category];
  if (categoryParam) params.set("category", categoryParam);

  return apiFetch(`/api/search?${params.toString()}`).then((data) => ({
    services: data.services.map(mapService),
    therapists: data.therapists.map(mapTherapist),
    articles: data.articles.map(mapArticle),
  }));
};

// ── CRM & administration (admin, REST — contrat du backend, sans conversion de casse) ──────────

/** Construit `?a=1&b=2` en ignorant les valeurs vides, pour ne pas envoyer de filtres inutiles. */
function toQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const adminDashboard = () => apiFetch("/api/admin/dashboard");

export const adminListContacts = (params) => apiFetch(`/api/admin/contacts${toQuery(params)}`);
export const adminGetContact = (id) => apiFetch(`/api/admin/contacts/${id}`);
export const adminCreateContact = (data) => apiFetch("/api/admin/contacts", { method: "POST", body: data });
export const adminUpdateContact = (id, data) => apiFetch(`/api/admin/contacts/${id}`, { method: "PATCH", body: data });

export const adminListRequests = (params) => apiFetch(`/api/admin/requests${toQuery(params)}`);
export const adminUpdateRequest = (id, data) => apiFetch(`/api/admin/requests/${id}`, { method: "PATCH", body: data });

export const adminListSubscribers = (params) => apiFetch(`/api/admin/newsletter${toQuery(params)}`);
export const adminUpdateSubscriber = (id, data) => apiFetch(`/api/admin/newsletter/${id}`, { method: "PATCH", body: data });

export const adminListUsers = (params) => apiFetch(`/api/admin/users${toQuery(params)}`);
export const adminCreateUser = (data) => apiFetch("/api/admin/users", { method: "POST", body: data });
export const adminUpdateUser = (id, data) => apiFetch(`/api/admin/users/${id}`, { method: "PATCH", body: data });

export const adminListAuditLogs = (params) => apiFetch(`/api/admin/audit-logs${toQuery(params)}`);

// ── Médecins (admin, REST) ──────────────────────────────────────────────────────
export const adminGetTherapists = () => apiFetch("/api/admin/therapists").then((data) => data.map(mapTherapist));
export const adminCreateTherapist = (data) =>
  apiFetch("/api/admin/therapists", { method: "POST", body: toTherapistInput(data) }).then(mapTherapist);
export const adminUpdateTherapist = (id, data) =>
  apiFetch(`/api/admin/therapists/${id}`, { method: "PUT", body: toTherapistInput(data) }).then(mapTherapist);
export const adminDeleteTherapist = (id) => apiFetch(`/api/admin/therapists/${id}`, { method: "DELETE" });

// ── therapist_services ────────────────────────────────────────────────────────
// All therapists for a service (confirmed + à confirmer) — for service detail page
export const getTherapistsForService = (service_id) =>
  apiFetch(`/api/services/${service_id}/therapists`).then((data) => data.map(mapTherapist));
// Only confirmed therapists for a service — for RDV selector
export const getTherapistsForServiceRdv = (service_id) =>
  apiFetch(`/api/services/${service_id}/therapists/available`).then((data) => data.map(mapTherapist));
// Services linked to a therapist — for doctor profile page
export const getServicesForTherapist = (therapist_id) =>
  apiFetch(`/api/therapists/${therapist_id}/services`).then((data) => data.map(mapService));
