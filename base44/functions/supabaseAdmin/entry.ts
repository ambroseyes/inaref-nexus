/**
 * Supabase Admin Proxy — service_role access for all protected operations.
 *
 * Security features (V1):
 *  - Rate limiting: 5 req / 60s per IP for public inserts (appointment, contact, newsletter)
 *  - Server-side field validation for all public inserts
 *  - Admin role check for all write/list admin ops
 *
 * Actions:
 *  Public inserts: insert_appointment, insert_contact, insert_newsletter
 *  Public reads:   list_services, list_therapists, list_articles, search,
 *                  list_therapists_for_service, list_services_for_therapist
 *  Admin only:     list_appointments, list_contacts, list_newsletter,
 *                  update_appointment, update_contact,
 *                  upsert_service, upsert_therapist, upsert_article,
 *                  delete_article, delete_newsletter, delete_therapist,
 *                  dashboard_stats, list_services_admin, list_therapists_admin, list_articles_admin,
 *                  upsert_therapist_service, delete_therapist_service, list_therapist_services_admin
 */

import { createClientFromRequest } from "npm:@base44/sdk@0.8.31";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const adminHeaders = {
  "apikey": SERVICE_ROLE_KEY,
  "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
  "Prefer": "return=representation",
};

async function pgREST(path: string, method = "GET", body?: unknown, extraHeaders?: Record<string, string>) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: { ...adminHeaders, ...extraHeaders },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || `PostgREST error ${res.status}`);
  return data;
}

// ── In-memory rate limiter ─────────────────────────────────────────────────────
const rateLimitMap = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count++;
  return true;
}

function getClientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    || req.headers.get("x-real-ip")
    || "unknown";
}

// ── Server-side field validation ───────────────────────────────────────────────
type ValidationRule = { required?: boolean; maxLen?: number; pattern?: RegExp };
type Schema = Record<string, ValidationRule>;

function validatePayload(data: Record<string, unknown>, schema: Schema): string | null {
  for (const [field, rules] of Object.entries(schema)) {
    const val = data[field];
    if (rules.required && (val === undefined || val === null || String(val).trim() === "")) {
      return `Champ requis manquant : ${field}`;
    }
    if (val !== undefined && val !== null) {
      const str = String(val);
      if (rules.maxLen && str.length > rules.maxLen) {
        return `Champ trop long : ${field} (max ${rules.maxLen} caractères)`;
      }
      if (rules.pattern && !rules.pattern.test(str)) {
        return `Format invalide : ${field}`;
      }
    }
  }
  return null;
}

const APPOINTMENT_SCHEMA: Schema = {
  patient_name: { required: true, maxLen: 120 },
  patient_phone: { required: true, maxLen: 30, pattern: /^[0-9\s\+\-\(\)]{6,30}$/ },
  service: { required: true, maxLen: 200 },
  patient_email: { maxLen: 254, pattern: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  notes: { maxLen: 2000 },
};

const CONTACT_SCHEMA: Schema = {
  name: { required: true, maxLen: 120 },
  email: { maxLen: 254, pattern: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { maxLen: 30 },
  message: { required: true, maxLen: 5000 },
};

const NEWSLETTER_SCHEMA: Schema = {
  email: { required: true, maxLen: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
};

// ── Allowed fields (prevent mass-assignment) ───────────────────────────────────
function pick(obj: Record<string, unknown>, keys: string[]): Record<string, unknown> {
  return Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
}

const APPOINTMENT_FIELDS = ["patient_name", "patient_email", "patient_phone", "civility", "service", "service_id", "therapist_id", "preferred_date", "preferred_time", "preferred_time_slot", "notes"];
const CONTACT_FIELDS = ["name", "email", "phone", "subject", "message", "source"];
const NEWSLETTER_FIELDS = ["email", "subscribed_at"];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action, payload = {}, filters = {} } = body;

    // ── Public inserts — rate-limited + validated ──────────────────────────
    const publicInsertActions = ["insert_appointment", "insert_contact", "insert_newsletter"];
    if (publicInsertActions.includes(action)) {
      const ip = getClientIp(req);
      if (!checkRateLimit(ip)) {
        return Response.json(
          { error: "Trop de demandes. Veuillez patienter quelques instants avant de réessayer." },
          { status: 429 }
        );
      }

      if (action === "insert_appointment") {
        const err = validatePayload(payload, APPOINTMENT_SCHEMA);
        if (err) return Response.json({ error: err }, { status: 400 });
        const safe = pick(payload, APPOINTMENT_FIELDS);
        const data = await pgREST("appointments", "POST", safe);
        return Response.json({ data });
      }

      if (action === "insert_contact") {
        const err = validatePayload(payload, CONTACT_SCHEMA);
        if (err) return Response.json({ error: err }, { status: 400 });
        const safe = pick(payload, CONTACT_FIELDS);
        const data = await pgREST("contacts", "POST", safe);
        return Response.json({ data });
      }

      if (action === "insert_newsletter") {
        const err = validatePayload(payload, NEWSLETTER_SCHEMA);
        if (err) return Response.json({ error: err }, { status: 400 });
        const safe = pick(payload, NEWSLETTER_FIELDS);
        const data = await pgREST("newsletter_subscribers", "POST", safe, {
          "Prefer": "resolution=ignore-duplicates,return=representation",
        });
        return Response.json({ data });
      }
    }

    // ── Public reads ───────────────────────────────────────────────────────
    if (action === "list_services") {
      const data = await pgREST("services?order=category.asc,name.asc");
      return Response.json({ data });
    }

    if (action === "list_therapists") {
      const data = await pgREST("therapists?order=display_order.asc");
      return Response.json({ data });
    }

    if (action === "list_articles") {
      const data = await pgREST("articles?order=published_at.desc&published_at=not.is.null");
      return Response.json({ data });
    }

    // ── therapist_services: public reads ──────────────────────────────────

    // Get therapists linked to a given service_id (with their therapist data joined)
    if (action === "list_therapists_for_service") {
      const { service_id } = payload;
      if (!service_id) return Response.json({ error: "service_id requis" }, { status: 400 });
      // Fetch the junction rows, then fetch therapist details for each
      const links = await pgREST(
        `therapist_services?service_id=eq.${service_id}&order=is_primary.desc,status.asc`
      );
      if (!links || links.length === 0) return Response.json({ data: [] });
      const ids = links.map((l: Record<string, unknown>) => l.therapist_id).join(",");
      const therapists = await pgREST(`therapists?id=in.(${ids})`);
      // Merge junction metadata onto each therapist record
      const merged = links.map((link: Record<string, unknown>) => {
        const t = therapists.find((th: Record<string, unknown>) => th.id === link.therapist_id);
        return t ? { ...t, is_primary: link.is_primary, assignment_status: link.status } : null;
      }).filter(Boolean);
      return Response.json({ data: merged });
    }

    // Get services linked to a given therapist_id
    if (action === "list_services_for_therapist") {
      const { therapist_id } = payload;
      if (!therapist_id) return Response.json({ error: "therapist_id requis" }, { status: 400 });
      const links = await pgREST(
        `therapist_services?therapist_id=eq.${therapist_id}&order=is_primary.desc`
      );
      if (!links || links.length === 0) return Response.json({ data: [] });
      const ids = links.map((l: Record<string, unknown>) => l.service_id).join(",");
      const services = await pgREST(`services?id=in.(${ids})`);
      return Response.json({ data: services });
    }

    // Get therapists bookable for a service (only confirmed — for RDV selector)
    if (action === "list_therapists_for_service_rdv") {
      const { service_id } = payload;
      if (!service_id) return Response.json({ error: "service_id requis" }, { status: 400 });
      const links = await pgREST(
        `therapist_services?service_id=eq.${service_id}&status=eq.confirme&order=is_primary.desc`
      );
      if (!links || links.length === 0) return Response.json({ data: [] });
      const ids = links.map((l: Record<string, unknown>) => l.therapist_id).join(",");
      const therapists = await pgREST(`therapists?id=in.(${ids})`);
      return Response.json({ data: therapists });
    }

    if (action === "search") {
      const q = encodeURIComponent(`%${payload.query || ""}%`);
      const cat = payload.category;
      const [services, therapists, articles] = await Promise.all([
        pgREST(`services?or=(name.ilike.${q},description.ilike.${q})&limit=10`),
        // Also search via therapist_services: find therapists linked to matching services
        pgREST(`therapists?or=(full_name.ilike.${q},specialty.ilike.${q},specialty_category.ilike.${q})&limit=10`),
        pgREST(`articles?or=(title.ilike.${q},excerpt.ilike.${q})&published_at=not.is.null&limit=10`),
      ]);
      let result: Record<string, unknown[]> = { services, therapists, articles };
      if (cat && cat !== "Tous") {
        if (cat === "Services") result = { services, therapists: [], articles: [] };
        else if (cat === "Médecins") result = { services: [], therapists, articles: [] };
        else if (cat === "Articles") result = { services: [], therapists: [], articles };
        else result = { services: [], therapists: [], articles: [] };
      }
      return Response.json({ data: result });
    }

    // ── Admin-only gate ────────────────────────────────────────────────────
    if (user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    if (action === "list_appointments") {
      const statusFilter = filters.status ? `&status=eq.${filters.status}` : "";
      const data = await pgREST(`appointments?order=created_at.desc&limit=200${statusFilter}`);
      return Response.json({ data });
    }

    if (action === "list_contacts") {
      const statusFilter = filters.status ? `&status=eq.${filters.status}` : "";
      const data = await pgREST(`contacts?order=created_at.desc&limit=200${statusFilter}`);
      return Response.json({ data });
    }

    if (action === "list_newsletter") {
      const data = await pgREST("newsletter_subscribers?order=subscribed_at.desc");
      return Response.json({ data });
    }

    if (action === "update_appointment") {
      const { id, ...fields } = payload;
      const safe = pick(fields, ["status", "admin_notes", "reminder_sent", "confirmed_date", "confirmed_time"]);
      const data = await pgREST(`appointments?id=eq.${id}`, "PATCH", safe);
      return Response.json({ data });
    }

    if (action === "update_contact") {
      const { id, ...fields } = payload;
      const safe = pick(fields, ["status", "admin_notes", "is_lead"]);
      const data = await pgREST(`contacts?id=eq.${id}`, "PATCH", safe);
      return Response.json({ data });
    }

    if (action === "upsert_service") {
      const data = await pgREST("services", "POST", payload, { "Prefer": "resolution=merge-duplicates,return=representation" });
      return Response.json({ data });
    }

    if (action === "upsert_therapist") {
      const data = await pgREST("therapists", "POST", payload, { "Prefer": "resolution=merge-duplicates,return=representation" });
      return Response.json({ data });
    }

    if (action === "upsert_article") {
      const data = await pgREST("articles", "POST", payload, { "Prefer": "resolution=merge-duplicates,return=representation" });
      return Response.json({ data });
    }

    if (action === "delete_article") {
      await pgREST(`articles?id=eq.${payload.id}`, "DELETE");
      return Response.json({ success: true });
    }

    if (action === "delete_newsletter") {
      await pgREST(`newsletter_subscribers?id=eq.${payload.id}`, "DELETE");
      return Response.json({ success: true });
    }

    if (action === "delete_therapist") {
      await pgREST(`therapists?id=eq.${payload.id}`, "DELETE");
      return Response.json({ success: true });
    }

    // ── therapist_services admin CRUD ──────────────────────────────────────
    if (action === "upsert_therapist_service") {
      const safe = pick(payload, ["id", "therapist_id", "service_id", "is_primary", "status"]);
      const data = await pgREST("therapist_services", "POST", safe, {
        "Prefer": "resolution=merge-duplicates,return=representation",
      });
      return Response.json({ data });
    }

    if (action === "delete_therapist_service") {
      await pgREST(`therapist_services?id=eq.${payload.id}`, "DELETE");
      return Response.json({ success: true });
    }

    if (action === "list_therapist_services_admin") {
      const data = await pgREST(
        "therapist_services?order=therapist_id.asc,is_primary.desc"
      );
      return Response.json({ data });
    }

    if (action === "dashboard_stats") {
      const [apptCounts, contactCounts, newsletterCount] = await Promise.all([
        pgREST("appointments?select=status"),
        pgREST("contacts?select=status,created_at"),
        pgREST("newsletter_subscribers?select=id,subscribed_at"),
      ]);
      return Response.json({ data: { appointments: apptCounts, contacts: contactCounts, newsletter: newsletterCount } });
    }

    if (action === "list_services_admin") {
      const data = await pgREST("services?order=category.asc,name.asc");
      return Response.json({ data });
    }

    if (action === "list_therapists_admin") {
      const data = await pgREST("therapists?order=display_order.asc");
      return Response.json({ data });
    }

    if (action === "list_articles_admin") {
      const data = await pgREST("articles?order=published_at.desc");
      return Response.json({ data });
    }

    return Response.json({ error: `Unknown action: ${action}` }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
});