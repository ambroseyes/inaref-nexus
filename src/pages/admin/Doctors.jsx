import React, { useState, useEffect } from "react";
import { Plus, Search, Edit3, Trash2, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useI18n } from "@/i18n/I18nContext";
import { adminGetTherapists, adminCreateTherapist, adminUpdateTherapist, adminDeleteTherapist } from "@/lib/api";

const departments = ["Médecine Générale", "Neurologie Adulte", "Neurologie Pédiatrique", "Rééducation Adulte et Médecine Gériatrique", "Rééducation Pédiatrique", "Rééducation Ostéoarticulaire", "Services Médico-Techniques"];
const emptyForm = { full_name: "", title: "", specialty: "", department: "", bio: "", qualifications: "", photo_url: "", email: "", phone: "", is_featured: false, order: 0 };

export default function AdminDoctors() {
  const { t } = useI18n();
  const deptLabels = t("departments");
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => adminGetTherapists().then((d) => { setDoctors(d); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  const openNew = () => { setForm(emptyForm); setEditing(null); setDialogOpen(true); };
  const openEdit = (d) => { setForm({ ...d }); setEditing(d.id); setDialogOpen(true); };

  const save = async () => {
    if (!form.full_name || !form.specialty) { toast({ title: t("admin.doctors.required"), variant: "destructive" }); return; }
    setSaving(true);
    try {
      if (editing) await adminUpdateTherapist(editing, form);
      else await adminCreateTherapist(form);
      toast({ title: editing ? t("admin.doctors.updated") : t("admin.doctors.added") });
      setDialogOpen(false);
      load();
    } catch (err) {
      toast({ title: err.message || t("admin.doctors.required"), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm(t("admin.doctors.confirmDelete"))) return;
    try {
      await adminDeleteTherapist(id);
      load();
    } catch (err) {
      toast({ title: err.message, variant: "destructive" });
    }
  };
  const filtered = doctors.filter((d) => !search || d.full_name.toLowerCase().includes(search.toLowerCase()) || (d.specialty || "").toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("admin.doctors.title")}</h2>
          <p className="text-gray-500 text-sm font-body">{t("admin.doctors.total", { n: doctors.length })}</p>
        </div>
        <Button onClick={openNew} className="bg-synapse-deep text-white rounded-xl font-body"><Plus className="w-4 h-4 mr-1.5" /> {t("admin.doctors.addBtn")}</Button>
      </div>

      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input placeholder={t("admin.doctors.searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" /></div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-synapse-linen flex items-center justify-center shrink-0 overflow-hidden">{d.photo_url ? <img src={d.photo_url} alt={d.full_name} className="w-full h-full object-cover" /> : <User className="w-7 h-7 text-synapse-slate/30" />}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-synapse-deep font-body">{d.title ? `${d.title} ` : ""}{d.full_name}</p>
                <p className="text-xs text-synapse-spark font-body">{d.specialty}</p>
                {d.department && <p className="text-xs text-gray-400 font-body mt-0.5">{deptLabels[d.department] || d.department}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => openEdit(d)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 flex items-center justify-center"><Edit3 className="w-3.5 h-3.5 text-gray-500" /></button>
                <button onClick={() => remove(d.id)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-red-50 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="col-span-2 text-center py-12 text-gray-400 font-body">{t("admin.doctors.empty")}</div>}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-heading">{editing ? t("admin.doctors.titleEdit") : t("admin.doctors.titleAdd")}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="font-body text-sm">{t("admin.doctors.titleLabel")}</Label><Input value={form.title} onChange={(e) => update("title", e.target.value)} className="mt-1 rounded-xl" placeholder="Dr." /></div>
              <div><Label className="font-body text-sm">{t("admin.doctors.nameLabel")}</Label><Input value={form.full_name} onChange={(e) => update("full_name", e.target.value)} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label className="font-body text-sm">{t("admin.doctors.specialtyLabel")}</Label><Input value={form.specialty} onChange={(e) => update("specialty", e.target.value)} className="mt-1 rounded-xl" /></div>
            <div>
              <Label className="font-body text-sm">{t("admin.doctors.deptLabel")}</Label>
              <Select onValueChange={(v) => update("department", v)} value={form.department}><SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder={t("admin.doctors.choose")} /></SelectTrigger><SelectContent>{departments.map((d) => <SelectItem key={d} value={d}>{deptLabels[d] || d}</SelectItem>)}</SelectContent></Select>
            </div>
            <div><Label className="font-body text-sm">{t("admin.doctors.bioLabel")}</Label><Textarea value={form.bio} onChange={(e) => update("bio", e.target.value)} rows={3} className="mt-1 rounded-xl" /></div>
            <div><Label className="font-body text-sm">{t("admin.doctors.photoUrlLabel")}</Label><Input value={form.photo_url} onChange={(e) => update("photo_url", e.target.value)} className="mt-1 rounded-xl" placeholder="https://..." /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="font-body text-sm">{t("admin.doctors.emailLabel")}</Label><Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className="mt-1 rounded-xl" /></div>
              <div><Label className="font-body text-sm">{t("admin.doctors.phoneLabel")}</Label><Input value={form.phone} onChange={(e) => update("phone", e.target.value)} className="mt-1 rounded-xl" /></div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-body cursor-pointer"><input type="checkbox" checked={form.is_featured} onChange={(e) => update("is_featured", e.target.checked)} className="rounded" /> {t("admin.doctors.featuredCheck")}</label>
              <div className="flex items-center gap-2"><Label className="font-body text-sm">{t("admin.doctors.orderLabel")}</Label><Input type="number" value={form.order} onChange={(e) => update("order", Number(e.target.value))} className="w-20 rounded-xl" /></div>
            </div>
            <Button onClick={save} disabled={saving} className="w-full bg-synapse-deep text-white rounded-xl font-body">{saving ? t("admin.doctors.saving") : t("admin.doctors.save")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}