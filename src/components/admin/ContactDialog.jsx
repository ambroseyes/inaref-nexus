import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminMutation } from "@/hooks/useAdminMutation";
import { AlertTriangle } from "lucide-react";
import { adminCreateContact, adminGetContact, adminUpdateContact } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useI18n } from "@/i18n/I18nContext";

export const CONTACT_TYPES = ["visitor", "prospect", "client", "partner", "supplier", "institutional"];
const TEXT_FIELDS = ["email", "phone", "organization", "position", "city", "country"];
/** @type {Record<string, any>} */
const EMPTY = { name: "", type: "visitor", email: "", phone: "", organization: "", position: "", city: "", country: "", notes: "" };

const toForm = (contact) => Object.fromEntries(Object.keys(EMPTY).map((key) => [key, contact?.[key] ?? EMPTY[key]]));

/**
 * Création ou modification d'un contact. En modification, charge la fiche pour afficher les doublons
 * potentiels (même email) et les demandes liées. Chaque échec d'enregistrement est signalé, jamais avalé.
 */
export default function ContactDialog({ contactId, open, onClose, readOnly = false }) {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [fieldError, setFieldError] = useState("");
  const isEdit = Boolean(contactId);

  const detail = useQuery({ queryKey: ["contact", contactId], queryFn: () => adminGetContact(contactId), enabled: open && isEdit });

  useEffect(() => {
    if (!open) return;
    setFieldError("");
    setForm(isEdit ? toForm(detail.data?.contact) : EMPTY);
  }, [open, isEdit, detail.data]);

  const save = useAdminMutation({
    mutationFn: (payload) => (isEdit ? adminUpdateContact(contactId, payload) : adminCreateContact(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.invalidateQueries({ queryKey: ["contact", contactId] });
      toast({ title: isEdit ? t("crm.common.updated") : t("crm.contacts.created") });
      onClose();
    },
    onError: (error) => toast({ title: t("crm.common.saveError"), description: error.message, variant: "destructive" }),
  });

  const update = (field, value) => setForm((previous) => ({ ...previous, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setFieldError(t("crm.contacts.nameRequired"));
    setFieldError("");
    save.mutate(form);
  };

  const duplicates = detail.data?.duplicates ?? [];
  const requests = detail.data?.contact?.requests ?? [];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? t("crm.contacts.dialogEdit") : t("crm.contacts.dialogNew")}</DialogTitle>
          <DialogDescription className="sr-only">{t("crm.contacts.title")}</DialogDescription>
        </DialogHeader>

        {isEdit && detail.isLoading && <p className="text-sm text-gray-500 font-body" role="status">{t("crm.common.loading")}</p>}
        {isEdit && detail.isError && (
          <div role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl p-3 font-body">
            {t("crm.common.loadError")} {detail.error?.message}
            <button type="button" onClick={() => detail.refetch()} className="ml-2 underline">{t("crm.common.retry")}</button>
          </div>
        )}

        {duplicates.length > 0 && (
          <div role="status" className="flex gap-2 text-xs text-amber-800 bg-amber-50 rounded-xl p-3 font-body">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {t("crm.contacts.duplicate", { n: duplicates.length })}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3" noValidate>
          <div>
            <Label htmlFor="contact-name">{t("crm.contacts.fields.name")} *</Label>
            <Input id="contact-name" value={form.name} onChange={(e) => update("name", e.target.value)} disabled={readOnly} aria-invalid={Boolean(fieldError)} />
            {fieldError && <p role="alert" className="text-xs text-red-600 mt-1 font-body">{fieldError}</p>}
          </div>
          <div>
            <Label>{t("crm.contacts.typeLabel")}</Label>
            <Select value={form.type} onValueChange={(value) => update("type", value)} disabled={readOnly}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CONTACT_TYPES.map((type) => <SelectItem key={type} value={type}>{t(`crm.contacts.types.${type}`)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {TEXT_FIELDS.map((field) => (
              <div key={field}>
                <Label htmlFor={`contact-${field}`}>{t(`crm.contacts.fields.${field}`)}</Label>
                <Input id={`contact-${field}`} type={field === "email" ? "email" : "text"} value={form[field]} onChange={(e) => update(field, e.target.value)} disabled={readOnly} />
              </div>
            ))}
          </div>
          <div>
            <Label htmlFor="contact-notes">{t("crm.contacts.fields.notes")}</Label>
            <Textarea id="contact-notes" rows={3} value={form.notes} onChange={(e) => update("notes", e.target.value)} disabled={readOnly} />
          </div>

          {isEdit && (
            <div>
              <p className="text-xs font-medium text-gray-500 font-body mb-1">{t("crm.contacts.requests")}</p>
              {requests.length === 0 ? (
                <p className="text-xs text-gray-400 font-body">{t("crm.contacts.noRequests")}</p>
              ) : (
                <ul className="text-xs text-gray-600 font-body space-y-1">
                  {requests.map((request) => <li key={request.id}>{t(`crm.requests.kinds.${request.kind}`)} — {request.subject || request.message?.slice(0, 60)}</li>)}
                </ul>
              )}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>{readOnly ? t("crm.common.close") : t("crm.common.cancel")}</Button>
            {!readOnly && <Button type="submit" disabled={save.isPending}>{save.isPending ? t("crm.common.saving") : t("crm.common.save")}</Button>}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
