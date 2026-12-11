import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminMutation } from "@/hooks/useAdminMutation";
import { Mail, Search, Download } from "lucide-react";
import moment from "moment";
import { adminListSubscribers, adminUpdateSubscriber } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import QueryState from "@/components/admin/QueryState";
import Pagination from "@/components/admin/Pagination";

const PER_PAGE = 25;
const STATUSES = ["subscribed", "unsubscribed"];
const STATUS_COLORS = { subscribed: "bg-emerald-100 text-emerald-700", unsubscribed: "bg-gray-100 text-gray-600" };

/** Échappe une cellule CSV et neutralise les formules (=, +, -, @) pour éviter l'injection dans un tableur. */
function csvCell(value) {
  const text = String(value ?? "");
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function AdminNewsletter() {
  const { t, locale } = useI18n();
  moment.locale(locale === "en" ? "en-gb" : "fr");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());

  const query = useQuery({
    queryKey: ["subscribers", { q, status, page }],
    queryFn: () => adminListSubscribers({ q, status: status === "all" ? "" : status, page, perPage: PER_PAGE }),
    placeholderData: (previous) => previous,
  });

  const update = useAdminMutation({
    mutationFn: ({ id, nextStatus }) => adminUpdateSubscriber(id, { status: nextStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscribers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({ title: t("crm.newsletter.updated") });
    },
    onError: (error) => toast({ title: t("crm.common.saveError"), description: error.message, variant: "destructive" }),
  });

  const toggle = (subscriber) => {
    const unsubscribing = subscriber.status === "subscribed";
    const question = unsubscribing ? t("crm.newsletter.confirmUnsubscribe") : t("crm.newsletter.confirmResubscribe");
    if (!window.confirm(question)) return;
    update.mutate({ id: subscriber.id, nextStatus: unsubscribing ? "unsubscribed" : "subscribed" });
  };

  const subscribers = query.data?.data ?? [];

  const exportCsv = () => {
    const rows = [["Email", "Date", "Status"], ...subscribers.map((s) => [s.email, s.subscribedAt, s.status])];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "newsletter_inaref.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("crm.newsletter.title")}</h2>
          {query.data && <p className="text-gray-500 text-sm font-body">{t("crm.newsletter.total", { n: subscribers.length })}</p>}
        </div>
        <Button onClick={exportCsv} disabled={subscribers.length === 0} variant="outline" className="rounded-xl font-body text-sm">
          <Download className="w-4 h-4 mr-1.5" /> {t("crm.newsletter.export")}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
          <Input aria-label={t("crm.common.search")} placeholder={t("crm.newsletter.searchPlaceholder")} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9 rounded-xl" />
        </div>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-48 rounded-xl" aria-label={t("crm.newsletter.headerStatus")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("crm.newsletter.allStatuses")}</SelectItem>
            {STATUSES.map((value) => <SelectItem key={value} value={value}>{t(`crm.newsletter.statuses.${value}`)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <QueryState query={query} isEmpty={subscribers.length === 0} emptyLabel={t("crm.newsletter.empty")}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th scope="col" className="text-left px-5 py-3 text-xs font-medium text-gray-500 font-body">{t("crm.newsletter.headerEmail")}</th>
                <th scope="col" className="text-left px-5 py-3 text-xs font-medium text-gray-500 font-body">{t("crm.newsletter.headerDate")}</th>
                <th scope="col" className="text-left px-5 py-3 text-xs font-medium text-gray-500 font-body">{t("crm.newsletter.headerStatus")}</th>
                <th scope="col" className="px-5 py-3"><span className="sr-only">{t("crm.common.edit")}</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3"><span className="flex items-center gap-2 text-sm text-synapse-deep font-body"><Mail className="w-4 h-4 text-synapse-spark" aria-hidden="true" />{subscriber.email}</span></td>
                  <td className="px-5 py-3 text-xs text-gray-500 font-body">{moment(subscriber.subscribedAt).format("DD/MM/YYYY")}</td>
                  <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-body ${STATUS_COLORS[subscriber.status]}`}>{t(`crm.newsletter.statuses.${subscriber.status}`)}</span></td>
                  <td className="px-5 py-3 text-right">
                    <Button size="sm" variant="outline" className="rounded-lg h-8 text-xs" disabled={update.isPending} onClick={() => toggle(subscriber)}>
                      {subscriber.status === "subscribed" ? t("crm.newsletter.unsubscribe") : t("crm.newsletter.resubscribe")}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-5 pb-3"><Pagination meta={query.data?.meta} onPage={setPage} /></div>
        </div>
      </QueryState>
    </div>
  );
}
