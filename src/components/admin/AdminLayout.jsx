import React, { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Calendar, Users, FileText, UserCog, Mail, Menu, X, ExternalLink, LogOut, Inbox, ShieldCheck, KeyRound } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import { useAuth } from "@/lib/AuthContext";
import { hasPermission } from "@/lib/permissions";

export default function AdminLayout() {
  const { t } = useI18n();
  const { logout, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Le menu n'affiche que ce que le rôle peut ouvrir (le serveur re-vérifie chaque appel).
  const allNavItems = [
    { path: "/admin", icon: LayoutDashboard, label: t("admin.nav.dashboard"), exact: true, permission: "content:read" },
    { path: "/admin/demandes", icon: Inbox, label: t("crm.nav.requests"), permission: "crm:read" },
    { path: "/admin/rendez-vous", icon: Calendar, label: t("admin.nav.appointments"), permission: "crm:read" },
    { path: "/admin/contacts", icon: Users, label: t("admin.nav.contacts"), permission: "crm:read" },
    { path: "/admin/newsletter", icon: Mail, label: t("admin.nav.newsletter"), permission: "newsletter:manage" },
    { path: "/admin/articles", icon: FileText, label: t("admin.nav.articles"), permission: "content:read" },
    { path: "/admin/medecins", icon: UserCog, label: t("admin.nav.doctors"), permission: "content:read" },
    { path: "/admin/equipe", icon: ShieldCheck, label: t("crm.nav.team"), permission: "users:manage" },
    { path: "/admin/securite", icon: KeyRound, label: t("mfa.nav"), permission: "content:read" },
  ];
  const navItems = allNavItems.filter((item) => hasPermission(user?.role, item.permission));

  const isActive = (item) => item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-synapse-deep transform transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-8 px-2">
            <div>
              <p className="font-heading font-bold text-white text-sm">INAREF</p>
              <p className="text-white/50 text-xs font-body">{t("admin.nav.adminLabel")}</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
          </div>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium font-body transition-colors ${isActive(item) ? "bg-white/15 text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-white/10 pt-4 space-y-1">
            <Link to="/" target="_blank" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors font-body"><ExternalLink className="w-4 h-4" /> {t("admin.nav.viewSite")}</Link>

            <button onClick={() => logout()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors font-body"><LogOut className="w-4 h-4" /> {t("admin.nav.logout")}</button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700"><Menu className="w-5 h-5" /></button>
          <h1 className="font-heading font-semibold text-synapse-deep text-sm">{navItems.find((i) => isActive(i))?.label || t("admin.nav.adminLabel")}</h1>
        </header>
        <main className="flex-1 p-6 overflow-auto"><Outlet /></main>
      </div>
    </div>
  );
}