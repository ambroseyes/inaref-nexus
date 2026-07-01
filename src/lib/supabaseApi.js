/**
 * Unified Supabase API client for the frontend.
 * - Public reads (services, therapists, published articles) go via the anon Supabase client directly.
 * - Protected writes and admin reads go via the supabaseAdmin backend function.
 */
import { base44 } from "@/api/base44Client";

async function invoke(action, payload = {}, filters = {}) {
  const res = await base44.functions.invoke("supabaseAdmin", { action, payload, filters });
  if (res.data?.error) throw new Error(res.data.error);
  return res.data?.data ?? res.data;
}

// ── Public ────────────────────────────────────────────────────────────────────

export const getServices = () => invoke("list_services");
export const getTherapists = () => invoke("list_therapists");
export const getArticles = () => invoke("list_articles");

export const insertAppointment = (data) => invoke("insert_appointment", data);
export const insertContact = (data) => invoke("insert_contact", data);
export const insertNewsletter = (email) => invoke("insert_newsletter", { email });

// ── Admin ─────────────────────────────────────────────────────────────────────

export const adminGetAppointments = (filters = {}) => invoke("list_appointments", {}, filters);
export const adminGetContacts = (filters = {}) => invoke("list_contacts", {}, filters);
export const adminGetNewsletter = () => invoke("list_newsletter");
export const adminGetServices = () => invoke("list_services_admin");
export const adminGetTherapists = () => invoke("list_therapists_admin");
export const adminGetArticles = () => invoke("list_articles_admin");

export const adminUpdateAppointment = (id, fields) => invoke("update_appointment", { id, ...fields });
export const adminUpdateContact = (id, fields) => invoke("update_contact", { id, ...fields });

export const adminUpsertService = (data) => invoke("upsert_service", data);
export const adminUpsertTherapist = (data) => invoke("upsert_therapist", data);
export const adminUpsertArticle = (data) => invoke("upsert_article", data);
export const adminDeleteArticle = (id) => invoke("delete_article", { id });
export const adminDeleteNewsletter = (id) => invoke("delete_newsletter", { id });

export const searchAll = (query, category) => invoke("search", { query, category });
export const adminDashboardStats = () => invoke("dashboard_stats");

// ── therapist_services ────────────────────────────────────────────────────────
// All therapists for a service (confirmed + à confirmer) — for service detail page
export const getTherapistsForService = (service_id) => invoke("list_therapists_for_service", { service_id });
// Only confirmed therapists for a service — for RDV selector
export const getTherapistsForServiceRdv = (service_id) => invoke("list_therapists_for_service_rdv", { service_id });
// Services linked to a therapist — for doctor profile page
export const getServicesForTherapist = (therapist_id) => invoke("list_services_for_therapist", { therapist_id });
// Admin CRUD
export const adminListTherapistServices = () => invoke("list_therapist_services_admin");
export const adminUpsertTherapistService = (data) => invoke("upsert_therapist_service", data);
export const adminDeleteTherapistService = (id) => invoke("delete_therapist_service", { id });