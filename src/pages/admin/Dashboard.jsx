import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Users, Inbox, Mail, Calendar, FileText, Stethoscope, ArrowRight, Info } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import moment from "moment";
import { adminDashboard } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";
import QueryState from "@/components/admin/QueryState";

const CONTACT_TYPES = ["visitor", "prospect", "client", "partner", "supplier", "institutional"];

/** @param {{ icon: any, label: string, value: number, to?: string }} props */
function StatCard({ icon: Icon, label, value, to }) {
  const body = (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 h-full hover:border-synapse-spark/40 transition-colors">
      <Icon className="w-5 h-5 text-synapse-spark mb-3" aria-hidden="true" />
      <p className="text-3xl font-heading font-bold text-synapse-deep">{value}</p>
      <p className="text-gray-500 text-xs font-body mt-1">{label}</p>
    </div>
  );

  return to ? <Link to={to} className="block">{body}</Link> : body;
}

export default function AdminDashboard() {
  const { t, locale } = useI18n();
  moment.locale(locale === "en" ? "en-gb" : "fr");
  const query = useQuery({ queryKey: ["dashboard"], queryFn: adminDashboard });
  const { crm, content } = query.data ?? {};

  const typeData = crm
    ? CONTACT_TYPES.map((type) => ({ name: t(`crm.contacts.types.${type}`), value: crm.contactsByType[type] ?? 0 }))
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("crm.dashboard.title")}</h2>
        <p className="text-gray-500 text-sm font-body">{t("crm.dashboard.welcome")}</p>
      </div>

      <QueryState query={query} isEmpty={false}>
        <>
          {crm ? (
            <section className="space-y-4" aria-labelledby="crm-heading">
              <h3 id="crm-heading" className="font-heading font-semibold text-synapse-deep">{t("crm.dashboard.crmTitle")}</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Inbox} label={t("crm.dashboard.newRequests")} value={crm.newRequests} to="/admin/demandes" />
                <StatCard icon={Users} label={t("crm.dashboard.contacts")} value={crm.contacts} to="/admin/contacts" />
                <StatCard icon={Calendar} label={t("crm.dashboard.appointmentsPending")} value={crm.appointmentsPending} to="/admin/rendez-vous" />
                <StatCard icon={Mail} label={t("crm.dashboard.subscribers")} value={crm.subscribers} />
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
                  <h4 className="font-body font-medium text-sm text-synapse-deep mb-3">{t("crm.dashboard.byType")}</h4>
                  <div className="h-56" role="img" aria-label={t("crm.dashboard.byType")}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={typeData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#0A2240" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-body font-medium text-sm text-synapse-deep">{t("crm.dashboard.recentRequests")}</h4>
                    <Link to="/admin/demandes" className="text-xs text-synapse-spark flex items-center gap-1 font-body">{t("crm.dashboard.seeAll")} <ArrowRight className="w-3 h-3" /></Link>
                  </div>
                  {crm.recentRequests.length === 0 ? (
                    <p className="text-sm text-gray-400 font-body py-6 text-center">{t("crm.dashboard.noRequests")}</p>
                  ) : (
                    <ul className="divide-y divide-gray-50">
                      {crm.recentRequests.map((request) => (
                        <li key={request.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm text-synapse-deep font-body truncate">{request.contact?.name ?? "—"}</p>
                            <p className="text-xs text-gray-500 font-body truncate">{t(`crm.requests.kinds.${request.kind}`)}{request.subject ? ` — ${request.subject}` : ""}</p>
                          </div>
                          <span className="text-xs text-gray-400 font-body shrink-0">{moment(request.createdAt).fromNow()}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <p className="flex items-center gap-2 text-sm text-gray-500 font-body bg-gray-50 rounded-xl p-4"><Info className="w-4 h-4 shrink-0" aria-hidden="true" /> {t("crm.dashboard.noCrm")}</p>
          )}

          {content && (
            <section className="space-y-4" aria-labelledby="content-heading">
              <h3 id="content-heading" className="font-heading font-semibold text-synapse-deep">{t("crm.dashboard.contentTitle")}</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={FileText} label={t("crm.dashboard.articles")} value={content.articles} to="/admin/articles" />
                <StatCard icon={Stethoscope} label={t("crm.dashboard.therapists")} value={content.therapists} to="/admin/medecins" />
                <StatCard icon={FileText} label={t("crm.dashboard.services")} value={content.services} />
              </div>
            </section>
          )}
        </>
      </QueryState>
    </div>
  );
}
