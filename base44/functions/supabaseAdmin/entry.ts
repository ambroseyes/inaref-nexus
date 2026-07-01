/**
 * Supabase Admin Proxy — service_role access for all protected operations.
 * Auth: requires valid Base44 session (admin role enforced for write ops).
 *
 * Actions:
 *  - list_appointments, list_contacts, list_newsletter
 *  - update_appointment, update_contact
 *  - insert_appointment, insert_contact, insert_newsletter
 *  - list_services, list_therapists, list_articles
 *  - upsert_service, upsert_therapist, upsert_article, delete_article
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

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action, payload = {}, filters = {} } = body;

    // ── Public inserts (no admin check needed) ─────────────────────────────
    if (action === "insert_appointment") {
      const data = await pgREST("appointments", "POST", payload);
      // TODO: trigger reminder stub — integrate Resend/Twilio later
      // await triggerReminderStub(data[0]);
      return Response.json({ data });
    }

    if (action === "insert_contact") {
      const data = await pgREST("contacts", "POST", payload);
      return Response.json({ data });
    }

    if (action === "insert_newsletter") {
      const data = await pgREST("newsletter_subscribers", "POST", payload, { "Prefer": "resolution=ignore-duplicates,return=representation" });
      return Response.json({ data });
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
      const q = "articles?order=published_at.desc&published_at=not.is.null";
      const data = await pgREST(q);
      return Response.json({ data });
    }

    // ── Admin-only operations ──────────────────────────────────────────────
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
      const data = await pgREST(`appointments?id=eq.${id}`, "PATCH", fields);
      return Response.json({ data });
    }

    if (action === "update_contact") {
      const { id, ...fields } = payload;
      const data = await pgREST(`contacts?id=eq.${id}`, "PATCH", fields);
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