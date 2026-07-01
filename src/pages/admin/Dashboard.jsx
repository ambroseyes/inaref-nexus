import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminGetAppointments, adminGetContacts, adminGetNewsletter } from "@/lib/supabaseApi";
import { Calendar, Users, Mail, Clock, ArrowRight, Info, TrendingUp, ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import moment from "moment";
import "moment/locale/fr";
moment.locale("fr");

const APPT_STATUS_LABELS = {
  "Demandé": "Demandé",
  "Trié": "Trié",
  "Confirmé": "Confirmé",
  "Suivi": "Suivi",
  "Annulé": "Annulé",
  // fallbacks for English keys in Supabase
  pending: "En attente",
  confirmed: "Confirmé",
  cancelled: "Annulé",
};

const APPT_COLORS = ["#0A2240", "#00D1FF", "#10B981", "#F59E0B", "#EF4444"];
const CONTACT_COLORS = ["#6D28D9", "#00D1FF", "#10B981", "#F59E0B", "#94A3B8"];

function buildStatusCounts(items, statusKey = "status") {
  const counts = {};
  items.forEach((item) => {
    const s = item[statusKey] || "Inconnu";
    counts[s] = (counts[s] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name: APPT_STATUS_LABELS[name] || name, value }));
}

function buildWeeklyTrend(items, dateKey = "created_at") {
  const byDay = {};
  items.forEach((item) => {
    const day = moment(item[dateKey]).format("DD/MM");
    byDay[day] = (byDay[day] || 0) + 1;
  });
  // last 7 days
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = moment().subtract(i, "days").format("DD/MM");
    days.push({ day: d, count: byDay[d] || 0 });
  }
  return days;
}

export default function AdminDashboard() {
  const [data, setData] = useState({ appointments: [], contacts: [], newsletter: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminGetAppointments(),
      adminGetContacts(),
      adminGetNewsletter(),
    ]).then(([appointments, contacts, newsletter]) => {
      setData({
        appointments: appointments || [],
        contacts: contacts || [],
        newsletter: newsletter || [],
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const { appointments, contacts, newsletter } = data;

  // Derived stats
  const pendingAppts = appointments.filter((a) => a.status === "Demandé" || a.status === "pending");
  const activeNewsletter = newsletter.filter((n) => n.is_active !== false);
  const newThisWeek = newsletter.filter((n) => moment(n.subscribed_at || n.created_at).isAfter(moment().subtract(7, "days")));
  const newContacts = contacts.slice(0, 5);

  const upcomingAppts = appointments
    .filter((a) => a.preferred_date && moment(a.preferred_date).isSameOrAfter(moment(), "day"))
    .sort((a, b) => moment(a.preferred_date).diff(moment(b.preferred_date)))
    .slice(0, 5);

  const apptStatusData = buildStatusCounts(appointments);
  const contactStatusData = buildStatusCounts(contacts);
  const apptTrend = buildWeeklyTrend(appointments);
  const newsletterTrend = buildWeeklyTrend(newsletter, "subscribed_at");

  const cards = [
    { label: "Rendez-vous", value: appointments.length, sub: `${pendingAppts.length} en attente`, icon: Calendar, color: "bg-blue-50 text-blue-600", path: "/admin/rendez-vous" },
    { label: "Contacts", value: contacts.length, sub: `${contacts.filter((c) => c.status === "Nouveau").length} nouveaux`, icon: Users, color: "bg-violet-50 text-violet-600", path: "/admin/contacts" },
    { label: "Abonnés newsletter", value: activeNewsletter.length, sub: `+${newThisWeek.length} cette semaine`, icon: Mail, color: "bg-amber-50 text-amber-600", path: "/admin/newsletter" },
    { label: "Demandes récentes", value: contacts.filter((c) => moment(c.created_at).isAfter(moment().subtract(7, "days"))).length, sub: "7 derniers jours", icon: TrendingUp, color: "bg-emerald-50 text-emerald-600", path: "/admin/contacts" },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64" role="status" aria-label="Chargement">
      <div className="w-8 h-8 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-synapse-deep">Tableau de bord</h1>
        <p className="text-gray-500 text-sm font-body mt-1">Bienvenue sur l'administration INAREF — {moment().format("dddd D MMMM YYYY")}</p>
      </div>

      {/* Analytics recommendation banner */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-blue-800 font-body">
          <strong>Recommandation :</strong> Pour un suivi fiable du trafic global (visites, sources, pages vues), connectez un outil dédié comme{" "}
          <a href="https://plausible.io" target="_blank" rel="noopener noreferrer" className="underline">Plausible Analytics</a> ou{" "}
          <a href="https://vercel.com/analytics" target="_blank" rel="noopener noreferrer" className="underline">Vercel Analytics</a>.
          Ces solutions sont plus fiables qu'un tracking maison et respectueuses du RGPD.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <Link key={i} to={card.path} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center`} aria-hidden="true">
                <card.icon className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300" aria-hidden="true" />
            </div>
            <p className="font-heading text-2xl font-bold text-synapse-deep">{card.value}</p>
            <p className="text-gray-500 text-xs font-body mt-0.5">{card.label}</p>
            <p className="text-gray-400 text-xs font-body mt-1">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Appointment status pie */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-heading font-semibold text-synapse-deep mb-4">Rendez-vous par statut</h2>
          {apptStatusData.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-10 font-body">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={apptStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name} (${value})`} labelLine={false}>
                  {apptStatusData.map((_, idx) => (
                    <Cell key={idx} fill={APPT_COLORS[idx % APPT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Appointment trend bar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-heading font-semibold text-synapse-deep mb-4">Nouvelles demandes — 7 derniers jours</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={apptTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fontFamily: "Inter" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Demandes" fill="#0A2240" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Second charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Contact status breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-heading font-semibold text-synapse-deep mb-4">Contacts CRM par statut</h2>
          {contactStatusData.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-10 font-body">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={contactStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {contactStatusData.map((_, idx) => (
                    <Cell key={idx} fill={CONTACT_COLORS[idx % CONTACT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Newsletter trend */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-heading font-semibold text-synapse-deep mb-4">Inscriptions newsletter — 7 derniers jours</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={newsletterTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fontFamily: "Inter" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Inscriptions" fill="#00D1FF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Upcoming appointments */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-gray-50">
          <h2 className="font-heading font-semibold text-synapse-deep">Prochains rendez-vous</h2>
          <Link to="/admin/rendez-vous" className="text-xs text-[#00D1FF] font-body">Voir tout →</Link>
        </div>
        <div className="p-4 space-y-2">
          {upcomingAppts.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6 font-body">Aucun rendez-vous à venir</p>
          ) : upcomingAppts.map((apt) => (
            <div key={apt.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex flex-col items-center justify-center shrink-0 text-blue-600">
                <span className="text-xs font-bold leading-none">{moment(apt.preferred_date).format("DD")}</span>
                <span className="text-[10px] uppercase">{moment(apt.preferred_date).format("MMM")}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-synapse-deep font-body truncate">{apt.patient_name}</p>
                <p className="text-xs text-gray-400 font-body">{apt.service || "—"}{apt.preferred_time ? ` · ${apt.preferred_time}` : ""}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-body shrink-0 ${
                apt.status === "Confirmé" ? "bg-green-100 text-green-700"
                : apt.status === "Annulé" ? "bg-red-100 text-red-700"
                : "bg-amber-100 text-amber-700"
              }`}>{apt.status || "Demandé"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent lists */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending appointments */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h2 className="font-heading font-semibold text-synapse-deep">Rendez-vous en attente</h2>
            <Link to="/admin/rendez-vous" className="text-xs text-[#00D1FF] font-body">Voir tout →</Link>
          </div>
          <div className="p-4 space-y-3">
            {pendingAppts.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6 font-body">Aucun rendez-vous en attente</p>
            ) : pendingAppts.slice(0, 5).map((apt) => (
              <div key={apt.id} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0" aria-hidden="true">
                  <Clock className="w-4 h-4 text-blue-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-synapse-deep font-body truncate">{apt.patient_name}</p>
                  <p className="text-xs text-gray-400 font-body">{apt.service || "—"}</p>
                  {apt.preferred_date && <p className="text-xs text-gray-400 font-body">{moment(apt.preferred_date).format("DD/MM/YYYY")}</p>}
                </div>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-body shrink-0">En attente</span>
              </div>
            ))}
          </div>
        </div>

        {/* New contacts */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h2 className="font-heading font-semibold text-synapse-deep">Contacts récents</h2>
            <Link to="/admin/contacts" className="text-xs text-[#00D1FF] font-body">Voir tout →</Link>
          </div>
          <div className="p-4 space-y-3">
            {newContacts.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6 font-body">Aucun contact récent</p>
            ) : newContacts.map((contact) => (
              <div key={contact.id} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0" aria-hidden="true">
                  <Users className="w-4 h-4 text-violet-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-synapse-deep font-body truncate">{contact.name}</p>
                  <p className="text-xs text-gray-500 font-body truncate">{contact.email || contact.phone || "—"}</p>
                  <p className="text-xs text-gray-400 font-body">{moment(contact.created_at).fromNow()}</p>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-body shrink-0">
                  {contact.status || "Nouveau"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Security & Ops Audit Panel */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-synapse-deep" aria-hidden="true" />
          <h2 className="font-heading font-semibold text-synapse-deep">Sécurité & Performance — Checklist V1</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { ok: true,  label: "Authentification admin", detail: "Base44 Auth — rôle admin requis sur toutes les routes /admin" },
            { ok: true,  label: "Rate limiting formulaires", detail: "5 req/60s par IP sur les inserts publics (RDV, Contact, Newsletter)" },
            { ok: true,  label: "Validation serveur (formulaires)", detail: "Champs requis, longueurs max, patterns email/téléphone vérifiés côté backend" },
            { ok: true,  label: "Mass-assignment protection", detail: "Seuls les champs autorisés sont transmis à Supabase (whitelist par entité)" },
            { ok: true,  label: "Clé service_role côté serveur", detail: "SERVICE_ROLE_KEY uniquement en variable d'environnement backend, jamais exposée au client" },
            { ok: null,  label: "RLS Supabase", detail: "À auditer : tables sensibles (appointments, contacts) doivent être en lecture publique désactivée" },
            { ok: null,  label: "MFA admin", detail: "Supabase Auth MFA API disponible — à activer en V2 (préparer en Settings > Auth)" },
            { ok: false, label: "Rate limiting production", detail: "V1 : in-memory (reset au cold start). Remplacer par Upstash Redis ou Cloudflare en production" },
            { ok: false, label: "Analytics trafic", detail: "Non implémenté (recommandé). Brancher Plausible ou Vercel Analytics — RGPD-friendly, zéro maintenance" },
          ].map((item, i) => (
            <div key={i} className={`flex items-start gap-2.5 p-3 rounded-xl border ${
              item.ok === true ? "bg-green-50 border-green-100"
              : item.ok === false ? "bg-amber-50 border-amber-100"
              : "bg-blue-50 border-blue-100"
            }`}>
              {item.ok === true && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />}
              {item.ok === false && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />}
              {item.ok === null && <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />}
              <div>
                <p className={`text-xs font-semibold font-body ${item.ok === true ? "text-green-800" : item.ok === false ? "text-amber-800" : "text-blue-800"}`}>{item.label}</p>
                <p className={`text-xs font-body mt-0.5 ${item.ok === true ? "text-green-700" : item.ok === false ? "text-amber-700" : "text-blue-700"}`}>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 font-body mt-4">
          <strong>RLS SQL à appliquer dans Supabase :</strong> <code className="bg-gray-100 px-1 rounded">ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;</code> — puis policy <code className="bg-gray-100 px-1 rounded">service_role BYPASS RLS</code> pour les opérations backend.
        </p>
      </div>
    </div>
  );
}