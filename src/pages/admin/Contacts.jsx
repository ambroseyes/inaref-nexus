import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminMutation } from "@/hooks/useAdminMutation";
import { Search, Mail, Phone, Plus, Archive, ArchiveRestore, Pencil, Building2 } from "lucide-react";
import moment from "moment";
import { adminListContacts, adminUpdateContact } from "@/lib/api";
import { hasPermission } from "@/lib/permissions";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/i18n/I18nContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import QueryState from "@/components/admin/QueryState";
import Pagination from "@/components/admin/Pagination";
import ContactDialog, { CONTACT_TYPES } from "@/components/admin/ContactDialog";

const PER_PAGE = 20;
const TYPE_COLORS = {
  visitor: "bg-gray-100 text-gray-600", prospect: "bg-blue-100 text-blue-700", client: "bg-emerald-100 text-emerald-700",
  partner: "bg-violet-100 text-violet-700", supplier: "bg-amber-100 text-amber-700", institutional: "bg-cyan-100 text-cyan-700",
};

export default function AdminContacts() {
  const { t, locale } = useI18n();
  moment.locale(locale === "en" ? "en-gb" : "fr");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const canWrite = hasPermission(user?.role, "crm:write");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState({ open: false, contactId: null });
  const q = useDebouncedValue(search.trim());

  const query = useQuery({
    queryKey: ["contacts", { q, type, archived, page }],
    queryFn: () => adminListContacts({ q, type: type === "all" ? "" : type, archived, page, perPage: PER_PAGE }),
    placeholderData: (previous) => previous,
  });

  const setArchivedState = useAdminMutation({
    mutationFn: ({ id, archive }) => adminUpdateContact(id, { archived: archive }),
    onSuccess: (_data, { archive }) => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast({ title: archive ? t("crm.contacts.archivedDone") : t("crm.contacts.restoredDone") });
    },
    onError: (error) => toast({ title: t("crm.common.saveError"), description: error.message, variant: "destructive" }),
  });

  const archive = (contact) => {
    if (!contact.archivedAt && !window.confirm(t("crm.contacts.confirmArchive"))) return;
    setArchivedState.mutate({ id: contact.id, archive: !contact.archivedAt });
  };

  const resetPage = (setter) => (value) => { setter(value); setPage(1); };
  const contacts = query.data?.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("crm.contacts.title")}</h2>
          {query.data && <p className="text-gray-500 text-sm font-body">{t("crm.contacts.total", { n: contacts.length })}</p>}
        </div>
        {canWrite && <Button onClick={() => setDialog({ open: true, contactId: null })} className="rounded-xl"><Plus className="w-4 h-4 mr-1.5" /> {t("crm.contacts.newBtn")}</Button>}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
          <Input aria-label={t("crm.common.search")} placeholder={t("crm.contacts.searchPlaceholder")} value={search} onChange={(e) => resetPage(setSearch)(e.target.value)} className="pl-9 rounded-xl" />
        </div>
        <Select value={type} onValueChange={resetPage(setType)}>
          <SelectTrigger className="w-full sm:w-48 rounded-xl" aria-label={t("crm.contacts.typeLabel")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("crm.common.all")}</SelectItem>
            {CONTACT_TYPES.map((value) => <SelectItem key={value} value={value}>{t(`crm.contacts.types.${value}`)}</SelectItem>)}
          </SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-sm text-gray-600 font-body">
          <input type="checkbox" checked={archived} onChange={(e) => resetPage(setArchived)(e.target.checked)} /> {t("crm.contacts.showArchived")}
        </label>
      </div>

      <QueryState query={query} isEmpty={contacts.length === 0} emptyLabel={t("crm.contacts.empty")}>
        <div className="space-y-3">
          {contacts.map((contact) => (
            <div key={contact.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-synapse-deep font-body">{contact.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-body ${TYPE_COLORS[contact.type] ?? TYPE_COLORS.visitor}`}>{t(`crm.contacts.types.${contact.type}`)}</span>
                  {contact.archivedAt && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 font-body">{t("crm.contacts.archivedBadge")}</span>}
                </div>
                <div className="flex items-center gap-4 mt-1.5 flex-wrap text-xs font-body">
                  {contact.email && <a href={`mailto:${contact.email}`} className="flex items-center gap-1 text-synapse-spark"><Mail className="w-3 h-3" /> {contact.email}</a>}
                  {contact.phone && <a href={`tel:${contact.phone}`} className="flex items-center gap-1 text-synapse-slate"><Phone className="w-3 h-3" /> {contact.phone}</a>}
                  {contact.organization && <span className="flex items-center gap-1 text-gray-500"><Building2 className="w-3 h-3" /> {contact.organization}</span>}
                  <span className="text-gray-400">{moment(contact.createdAt).fromNow()}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 lg:shrink-0">
                <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setDialog({ open: true, contactId: contact.id })}>
                  <Pencil className="w-3.5 h-3.5 mr-1.5" /> {canWrite ? t("crm.common.edit") : t("crm.common.view")}
                </Button>
                {canWrite && (
                  <Button variant="outline" size="sm" className="rounded-xl" disabled={setArchivedState.isPending} onClick={() => archive(contact)}>
                    {contact.archivedAt ? <ArchiveRestore className="w-3.5 h-3.5 mr-1.5" /> : <Archive className="w-3.5 h-3.5 mr-1.5" />}
                    {contact.archivedAt ? t("crm.contacts.restore") : t("crm.contacts.archive")}
                  </Button>
                )}
              </div>
            </div>
          ))}
          <Pagination meta={query.data?.meta} onPage={setPage} />
        </div>
      </QueryState>

      <ContactDialog open={dialog.open} contactId={dialog.contactId} readOnly={!canWrite} onClose={() => setDialog({ open: false, contactId: null })} />
    </div>
  );
}
