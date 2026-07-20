import React, { useState, useEffect } from "react";
import { adminGetNewsletter, adminDeleteNewsletter } from "@/lib/supabaseApi";
import { Mail, Search, Trash2, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";
import { useI18n } from "@/i18n/I18nContext";

export default function AdminNewsletter() {
  const { t, locale } = useI18n();
  moment.locale(locale === "en" ? "en-gb" : "fr");
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const load = () => adminGetNewsletter().then((d) => { setSubscribers(d || []); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (id) => { if (!confirm(t("admin.newsletter.confirmDelete"))) return; await adminDeleteNewsletter(id); toast({ title: t("admin.newsletter.deleted") }); load(); };

  const exportCSV = () => {
    const csv = ["Email,Date"].concat(subscribers.map((s) => `${s.email},${s.subscribed_at || s.created_at}`)).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "newsletter_inaref.csv"; a.click(); URL.revokeObjectURL(url);
  };

  const filtered = subscribers.filter((s) => !search || s.email.toLowerCase().includes(search.toLowerCase()));
  const active = subscribers.filter((s) => s.is_active !== false);

  const stats = [
    { label: t("admin.newsletter.totalLabel"), value: subscribers.length, color: "bg-blue-50 text-blue-700" },
    { label: t("admin.newsletter.activeLabel"), value: active.length, color: "bg-emerald-50 text-emerald-700" },
    { label: t("admin.newsletter.monthLabel"), value: subscribers.filter((s) => moment(s.subscribed_at || s.created_at).isAfter(moment().startOf("month"))).length, color: "bg-violet-50 text-violet-700" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("admin.newsletter.title")}</h2>
          <p className="text-gray-500 text-sm font-body">{t("admin.newsletter.total", { n: subscribers.length })}</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="rounded-xl font-body text-sm"><Download className="w-4 h-4 mr-1.5" /> {t("admin.newsletter.export")}</Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-center">
            <p className={`text-2xl font-heading font-bold ${stat.color.split(" ")[1]}`}>{stat.value}</p>
            <p className="text-gray-500 text-xs font-body mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input placeholder={t("admin.newsletter.searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" /></div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 font-body">{t("admin.newsletter.headerEmail")}</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 font-body">{t("admin.newsletter.headerDate")}</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 font-body">{t("admin.newsletter.headerStatus")}</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-12 text-gray-400 font-body">{t("admin.newsletter.empty")}</td></tr>
              ) : filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3"><div className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#00D1FF]" /><span className="text-sm text-synapse-deep font-body">{s.email}</span></div></td>
                  <td className="px-5 py-3 text-xs text-gray-400 font-body">{moment(s.subscribed_at || s.created_at).format("DD/MM/YYYY")}</td>
                  <td className="px-5 py-3"><span className="text-xs px-2 py-0.5 rounded-full font-body bg-emerald-100 text-emerald-700">{t("admin.newsletter.activeBadge")}</span></td>
                  <td className="px-5 py-3 text-right"><button onClick={() => remove(s.id)} className="w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center ml-auto"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}