import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Calendar, Users, FileText, Mail, TrendingUp, Clock, ArrowRight, CheckCircle, AlertCircle } from "lucide-react";
import moment from "moment";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ appointments: [], contacts: [], articles: [], newsletter: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.Appointment.list("-created_date", 50),
      base44.entities.Contact.list("-created_date", 50),
      base44.entities.Article.list("-created_date", 20),
      base44.entities.Newsletter.list("-created_date", 50),
    ]).then(([appointments, contacts, articles, newsletter]) => {
      setStats({ appointments, contacts, articles, newsletter });
      setLoading(false);
    });
  }, []);

  const cards = [
    { label: "Rendez-vous", value: stats.appointments.length, sub: `${stats.appointments.filter(a => a.status === "Demandé").length} en attente`, icon: Calendar, color: "bg-blue-50 text-blue-600", path: "/admin/rendez-vous" },
    { label: "Contacts", value: stats.contacts.length, sub: `${stats.contacts.filter(c => c.status === "Nouveau").length} nouveaux`, icon: Users, color: "bg-violet-50 text-violet-600", path: "/admin/contacts" },
    { label: "Articles publiés", value: stats.articles.filter(a => a.is_published).length, sub: `${stats.articles.length} total`, icon: FileText, color: "bg-emerald-50 text-emerald-600", path: "/admin/articles" },
    { label: "Abonnés newsletter", value: stats.newsletter.filter(n => n.is_active).length, sub: "abonnés actifs", icon: Mail, color: "bg-amber-50 text-amber-600", path: "/admin/newsletter" },
  ];

  const pendingAppointments = stats.appointments.filter(a => a.status === "Demandé").slice(0, 5);
  const newContacts = stats.contacts.filter(c => c.status === "Nouveau").slice(0, 5);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-synapse-deep">Tableau de bord</h2>
        <p className="text-gray-500 text-sm font-body mt-1">Bienvenue sur l'administration INAREF — {moment().format("dddd D MMMM YYYY")}</p>
      </div>

      {/* Stats cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <Link key={i} to={card.path} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300" />
            </div>
            <p className="font-heading text-2xl font-bold text-synapse-deep">{card.value}</p>
            <p className="text-gray-500 text-xs font-body mt-0.5">{card.label}</p>
            <p className="text-gray-400 text-xs font-body mt-1">{card.sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent appointments */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h3 className="font-heading font-semibold text-synapse-deep">Rendez-vous en attente</h3>
            <Link to="/admin/rendez-vous" className="text-xs text-[#00D1FF] font-body">Voir tout →</Link>
          </div>
          <div className="p-4 space-y-3">
            {pendingAppointments.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6 font-body">Aucun rendez-vous en attente</p>
            ) : pendingAppointments.map((apt) => (
              <div key={apt.id} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-blue-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-synapse-deep font-body truncate">{apt.patient_name}</p>
                  <p className="text-xs text-gray-500 font-body">{apt.service}</p>
                  {apt.preferred_date && <p className="text-xs text-gray-400 font-body">{moment(apt.preferred_date).format("DD/MM/YYYY")}</p>}
                </div>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-body shrink-0">{apt.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* New contacts */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h3 className="font-heading font-semibold text-synapse-deep">Nouveaux contacts</h3>
            <Link to="/admin/contacts" className="text-xs text-[#00D1FF] font-body">Voir tout →</Link>
          </div>
          <div className="p-4 space-y-3">
            {newContacts.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6 font-body">Aucun nouveau contact</p>
            ) : newContacts.map((contact) => (
              <div key={contact.id} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-violet-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-synapse-deep font-body truncate">{contact.name}</p>
                  <p className="text-xs text-gray-500 font-body truncate">{contact.subject || contact.email || "Sans sujet"}</p>
                  <p className="text-xs text-gray-400 font-body">{moment(contact.created_date).fromNow()}</p>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-body shrink-0">{contact.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}