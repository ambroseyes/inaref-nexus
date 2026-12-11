import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminMutation } from "@/hooks/useAdminMutation";
import { Mail, Phone, User } from "lucide-react";
import moment from "moment";
import { adminListRequests, adminUpdateRequest } from "@/lib/api";
import { hasPermission } from "@/lib/permissions";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/i18n/I18nContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import QueryState from "@/components/admin/QueryState";
import Pagination from "@/components/admin/Pagination";

const PER_PAGE = 20;
const STATUSES = ["new", "in_progress", "processed", "archived"];
const KINDS = ["contact_form", "appointment", "newsletter"];
const STATUS_COLORS = {
  new: "bg-blue-100 text-blue-700", in_progress: "bg-violet-100 text-violet-700",
  processed: "bg-emerald-100 text-emerald-700", archived: "bg-gray-100 text-gray-600",
};

export default function AdminRequests() {
  const { t, locale } = useI18n();
  moment.locale(locale === "en" ? "en-gb" : "fr");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const canWrite = hasPermission(user?.role, "crm:write");
  const canAssign = hasPermission(user?.role, "crm:assign");

  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["requests", { status, kind, page }],
    queryFn: () => adminListRequests({ status: status === "all" ? "" : status, kind: kind === "all" ? "" : kind, page, perPage: PER_PAGE }),
    placeholderData: (previous) => previous,
  });

  const update = useAdminMutation({
    mutationFn: ({ id, data }) => adminUpdateRequest(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({ title: t("crm.requests.updated") });
    },
    onError: (error) => toast({ title: t("crm.common.saveError"), description: error.message, variant: "destructive" }),
  });

  const filter = (setter) => (value) => { setter(value); setPage(1); };
  const requests = query.data?.data ?? [];

  const assignmentLabel = (request) => {
    if (!request.assignedToId) return t("crm.requests.unassigned");
    return request.assignedToId === user?.id ? t("crm.requests.assignedToMe") : t("crm.requests.assignedToOther");
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("crm.requests.title")}</h2>
        {query.data && <p className="text-gray-500 text-sm font-body">{t("crm.requests.total", { n: requests.length })}</p>}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={status} onValueChange={filter(setStatus)}>
          <SelectTrigger className="w-full sm:w-52 rounded-xl" aria-label={t("crm.requests.status")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("crm.requests.allStatuses")}</SelectItem>
            {STATUSES.map((value) => <SelectItem key={value} value={value}>{t(`crm.requests.statuses.${value}`)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={kind} onValueChange={filter(setKind)}>
          <SelectTrigger className="w-full sm:w-56 rounded-xl" aria-label={t("crm.requests.allKinds")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("crm.requests.allKinds")}</SelectItem>
            {KINDS.map((value) => <SelectItem key={value} value={value}>{t(`crm.requests.kinds.${value}`)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <QueryState query={query} isEmpty={requests.length === 0} emptyLabel={t("crm.requests.empty")}>
        <div className="space-y-3">
          {requests.map((request) => (
            <article key={request.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs px-2 py-0.5 rounded-full bg-synapse-deep/10 text-synapse-deep font-body">{t(`crm.requests.kinds.${request.kind}`)}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-body ${STATUS_COLORS[request.status]}`}>{t(`crm.requests.statuses.${request.status}`)}</span>
                <span className="text-xs text-gray-400 font-body">{moment(request.createdAt).format("DD/MM/YYYY HH:mm")}</span>
                <span className="text-xs text-gray-500 font-body ml-auto flex items-center gap-1"><User className="w-3 h-3" /> {assignmentLabel(request)}</span>
              </div>

              {request.contact && (
                <div className="flex items-center gap-4 flex-wrap text-xs font-body">
                  <span className="font-medium text-synapse-deep text-sm">{request.contact.name}</span>
                  {request.contact.email && <a href={`mailto:${request.contact.email}`} className="flex items-center gap-1 text-synapse-spark"><Mail className="w-3 h-3" /> {request.contact.email}</a>}
                  {request.contact.phone && <a href={`tel:${request.contact.phone}`} className="flex items-center gap-1 text-synapse-slate"><Phone className="w-3 h-3" /> {request.contact.phone}</a>}
                </div>
              )}

              {(request.subject || request.message) && (
                <div className="text-sm text-gray-600 font-body">
                  {request.subject && <p className="font-medium">{request.subject}</p>}
                  {/* Texte brut : le contenu saisi par un visiteur n'est jamais interprété comme du HTML. */}
                  {request.message && <p className="whitespace-pre-line mt-1">{request.message}</p>}
                </div>
              )}

              {canWrite && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Select value={request.status} onValueChange={(value) => update.mutate({ id: request.id, data: { status: value } })} disabled={update.isPending}>
                    <SelectTrigger className="h-8 text-xs rounded-lg w-40" aria-label={t("crm.requests.status")}><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map((value) => <SelectItem key={value} value={value} className="text-xs">{t(`crm.requests.statuses.${value}`)}</SelectItem>)}</SelectContent>
                  </Select>
                  {canAssign && (
                    request.assignedToId ? (
                      <Button size="sm" variant="outline" className="rounded-lg h-8 text-xs" disabled={update.isPending} onClick={() => update.mutate({ id: request.id, data: { assignedToId: null } })}>{t("crm.requests.unassign")}</Button>
                    ) : (
                      <Button size="sm" variant="outline" className="rounded-lg h-8 text-xs" disabled={update.isPending} onClick={() => update.mutate({ id: request.id, data: { assignedToId: user.id } })}>{t("crm.requests.assignToMe")}</Button>
                    )
                  )}
                </div>
              )}
            </article>
          ))}
          <Pagination meta={query.data?.meta} onPage={setPage} />
        </div>
      </QueryState>
    </div>
  );
}
