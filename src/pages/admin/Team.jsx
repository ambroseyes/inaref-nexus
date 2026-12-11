import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminMutation } from "@/hooks/useAdminMutation";
import { Search, Plus } from "lucide-react";
import { adminCreateUser, adminListUsers, adminUpdateUser } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/i18n/I18nContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import QueryState from "@/components/admin/QueryState";
import Pagination from "@/components/admin/Pagination";

const PER_PAGE = 20;
const ROLES = ["admin", "editor", "sales_manager", "collaborator", "viewer"];
const EMPTY_FORM = { name: "", email: "", password: "", role: "viewer" };

function NewAccountDialog({ open, onClose }) {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  const create = useAdminMutation({
    mutationFn: adminCreateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({ title: t("crm.team.created") });
      setForm(EMPTY_FORM);
      onClose();
    },
    onError: (error) => {
      // Le serveur renvoie les erreurs par champ (email déjà utilisé, mot de passe trop court…) : on les affiche.
      setFieldErrors(error.errors ?? {});
      toast({ title: t("crm.common.saveError"), description: error.message, variant: "destructive" });
    },
  });

  const submit = (event) => {
    event.preventDefault();
    setFieldErrors({});
    create.mutate(form);
  };
  const update = (field, value) => setForm((previous) => ({ ...previous, [field]: value }));
  const errorOf = (field) => fieldErrors[field]?.[0];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("crm.team.dialogNew")}</DialogTitle>
          <DialogDescription className="sr-only">{t("crm.team.title")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          {[["name", "text"], ["email", "email"], ["password", "password"]].map(([field, type]) => (
            <div key={field}>
              <Label htmlFor={`user-${field}`}>{t(`crm.team.${field}`)}</Label>
              <Input id={`user-${field}`} type={type} required autoComplete={field === "password" ? "new-password" : "off"} value={form[field]} onChange={(e) => update(field, e.target.value)} aria-invalid={Boolean(errorOf(field))} />
              {errorOf(field) && <p role="alert" className="text-xs text-red-600 mt-1 font-body">{errorOf(field)}</p>}
            </div>
          ))}
          <div>
            <Label>{t("crm.team.role")}</Label>
            <Select value={form.role} onValueChange={(value) => update("role", value)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((role) => <SelectItem key={role} value={role}>{t(`crm.team.roles.${role}`)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>{t("crm.common.cancel")}</Button>
            <Button type="submit" disabled={create.isPending}>{create.isPending ? t("crm.common.saving") : t("crm.common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminTeam() {
  const { t } = useI18n();
  const { user: me } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const q = useDebouncedValue(search.trim());

  const query = useQuery({
    queryKey: ["users", { q, role, page }],
    queryFn: () => adminListUsers({ q, role: role === "all" ? "" : role, page, perPage: PER_PAGE }),
    placeholderData: (previous) => previous,
  });

  const update = useAdminMutation({
    mutationFn: ({ id, data }) => adminUpdateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({ title: t("crm.team.updated") });
    },
    onError: (error) => toast({ title: t("crm.common.saveError"), description: error.message, variant: "destructive" }),
  });

  const toggleActive = (account) => {
    if (account.isActive && !window.confirm(t("crm.team.confirmDeactivate"))) return;
    update.mutate({ id: account.id, data: { isActive: !account.isActive } });
  };

  const accounts = query.data?.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("crm.team.title")}</h2>
          {query.data && <p className="text-gray-500 text-sm font-body">{t("crm.team.total", { n: accounts.length })}</p>}
        </div>
        <Button onClick={() => setCreating(true)} className="rounded-xl"><Plus className="w-4 h-4 mr-1.5" /> {t("crm.team.newBtn")}</Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
          <Input aria-label={t("crm.common.search")} placeholder={t("crm.team.searchPlaceholder")} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9 rounded-xl" />
        </div>
        <Select value={role} onValueChange={(value) => { setRole(value); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-56 rounded-xl" aria-label={t("crm.team.role")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("crm.team.allRoles")}</SelectItem>
            {ROLES.map((value) => <SelectItem key={value} value={value}>{t(`crm.team.roles.${value}`)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <QueryState query={query} isEmpty={accounts.length === 0} emptyLabel={t("crm.team.empty")}>
        <div className="space-y-3">
          {accounts.map((account) => {
            const isMe = account.id === me?.id;
            return (
              <div key={account.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-synapse-deep font-body">{account.name}</p>
                    {isMe && <span className="text-xs text-gray-500 font-body">({t("crm.team.you")})</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-body ${account.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                      {account.isActive ? t("crm.team.active") : t("crm.team.inactive")}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-body mt-1">{account.email}</p>
                </div>
                <div className="flex items-center gap-2 lg:shrink-0">
                  {/* Le serveur refuse de modifier son propre rôle : on ne propose pas l'action. */}
                  <Select value={account.role} disabled={isMe || update.isPending} onValueChange={(value) => update.mutate({ id: account.id, data: { role: value } })}>
                    <SelectTrigger className="h-8 text-xs rounded-lg w-48" aria-label={t("crm.team.role")}><SelectValue /></SelectTrigger>
                    <SelectContent>{ROLES.map((value) => <SelectItem key={value} value={value} className="text-xs">{t(`crm.team.roles.${value}`)}</SelectItem>)}</SelectContent>
                  </Select>
                  <Button size="sm" variant="outline" className="rounded-lg h-8 text-xs" disabled={isMe || update.isPending} onClick={() => toggleActive(account)}>
                    {account.isActive ? t("crm.team.deactivate") : t("crm.team.activate")}
                  </Button>
                </div>
              </div>
            );
          })}
          <Pagination meta={query.data?.meta} onPage={setPage} />
        </div>
      </QueryState>

      <NewAccountDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
