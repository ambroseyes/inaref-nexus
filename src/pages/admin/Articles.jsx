import React, { useState, useEffect, useRef } from "react";
import { Plus, Search, Edit3, Trash2, Eye, EyeOff, Upload, Star, X, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import ReactMarkdown from "react-markdown";
import moment from "moment";
import { useI18n } from "@/i18n/I18nContext";
import { adminGetArticles, adminCreateArticle, adminUpdateArticle, adminDeleteArticle } from "@/lib/api";

const categories = ["Actualités", "Événements", "Recherche", "Éducation", "Santé"];
const statusFilters = ["Tous", "Publié", "Brouillon", "À la une"];
const emptyForm = { title: "", category: "", excerpt: "", content: "", author: "", tags: "", image_url: "", is_published: true, is_featured: false, publish_date: "" };

export default function AdminArticles() {
  const { t, locale } = useI18n();
  moment.locale(locale === "en" ? "en-gb" : "fr");
  const statusLabels = t("admin.articles.statusLabels");
  const statsLabels = t("admin.articles.stats");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Tous");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(false);
  const fileRef = useRef(null);
  const { toast } = useToast();

  const load = () => adminGetArticles().then((d) => { setArticles(d); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  const openNew = () => { setForm(emptyForm); setEditing(null); setPreview(false); setDialogOpen(true); };
  const openEdit = (a) => { setForm({ ...emptyForm, ...a }); setEditing(a.id); setPreview(false); setDialogOpen(true); };

  const save = async () => {
    if (!form.title || !form.category) { toast({ title: t("admin.articles.required"), variant: "destructive" }); return; }
    setSaving(true);
    try {
      if (editing) await adminUpdateArticle(editing, form);
      else await adminCreateArticle(form);
      toast({ title: editing ? t("admin.articles.updated") : t("admin.articles.created") });
      setDialogOpen(false);
    } catch (e) {
      toast({ title: t("admin.articles.error"), description: e.message, variant: "destructive" });
    } finally { setSaving(false); load(); }
  };

  const remove = async (id) => {
    if (!confirm(t("admin.articles.confirmDelete"))) return;
    try { await adminDeleteArticle(id); toast({ title: t("admin.articles.deleted") }); load(); }
    catch (e) { toast({ title: e.message, variant: "destructive" }); }
  };
  const togglePublish = async (a) => { await adminUpdateArticle(a.id, { is_published: !a.is_published }); load(); };
  const toggleFeatured = async (a) => { await adminUpdateArticle(a.id, { is_featured: !a.is_featured }); load(); };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    // TODO: brancher l'upload d'image vers ton propre backend/stockage.
    toast({ title: t("admin.articles.uploadFailed"), variant: "destructive" });
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const filtered = articles.filter((a) => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "Tous" || a.category === categoryFilter;
    const matchStatus = statusFilter === "Tous" ? true : statusFilter === "Publié" ? a.is_published : statusFilter === "Brouillon" ? !a.is_published : statusFilter === "À la une" ? a.is_featured : true;
    return matchSearch && matchCat && matchStatus;
  });

  const publishedCount = articles.filter((a) => a.is_published).length;
  const draftCount = articles.length - publishedCount;
  const featuredCount = articles.filter((a) => a.is_featured).length;

  const statCards = [
    { l: statsLabels.total, v: articles.length, c: "text-synapse-deep" },
    { l: statsLabels.published, v: publishedCount, c: "text-emerald-600" },
    { l: statsLabels.drafts, v: draftCount, c: "text-amber-600" },
    { l: statsLabels.featured, v: featuredCount, c: "text-synapse-spark" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("admin.articles.title")}</h2>
          <p className="text-gray-500 text-sm font-body">{t("admin.articles.summary", { n: articles.length, p: publishedCount, d: draftCount })}</p>
        </div>
        <Button onClick={openNew} className="bg-synapse-deep text-white rounded-xl font-body"><Plus className="w-4 h-4 mr-1.5" /> {t("admin.articles.newBtn")}</Button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {statCards.map((s) => (
          <div key={s.l} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 text-center">
            <p className={`text-2xl font-heading font-bold ${s.c}`}>{s.v}</p>
            <p className="text-gray-500 text-xs font-body mt-1">{s.l}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input placeholder={t("admin.articles.searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" /></div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44 rounded-xl"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="Tous">{t("admin.articles.allCats")}</SelectItem>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 rounded-xl"><SelectValue /></SelectTrigger>
          <SelectContent>{statusFilters.map((s) => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-4">
              {a.image_url ? <img src={a.image_url} alt={a.title} className="w-16 h-14 rounded-lg object-cover shrink-0" /> : <div className="w-16 h-14 rounded-lg bg-synapse-linen flex items-center justify-center shrink-0"><FileText className="w-5 h-5 text-synapse-slate/40" /></div>}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-synapse-deep font-body truncate">{a.title}</p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs bg-synapse-linen text-synapse-slate px-2 py-0.5 rounded-full font-body">{a.category}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-body ${a.is_published ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{a.is_published ? t("admin.articles.publishedBadge") : t("admin.articles.draftBadge")}</span>
                  {a.is_featured && <span className="text-xs px-2 py-0.5 rounded-full font-body bg-synapse-spark/10 text-synapse-spark flex items-center gap-1"><Star className="w-3 h-3" /> {t("admin.articles.featuredBadge")}</span>}
                  <span className="text-xs text-gray-400 font-body">{moment(a.publish_date || a.created_date).format("DD/MM/YY")}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => toggleFeatured(a)} title={t("admin.articles.toggleFeatured")} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${a.is_featured ? "bg-synapse-spark/10" : "bg-gray-50 hover:bg-gray-100"}`}><Star className={`w-4 h-4 ${a.is_featured ? "text-synapse-spark" : "text-gray-400"}`} /></button>
                <button onClick={() => togglePublish(a)} title={t("admin.articles.togglePublish")} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors">{a.is_published ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}</button>
                <button onClick={() => openEdit(a)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 flex items-center justify-center transition-colors"><Edit3 className="w-4 h-4 text-gray-500" /></button>
                <button onClick={() => remove(a.id)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-red-50 flex items-center justify-center transition-colors"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 font-body">{t("admin.articles.empty")}</div>}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-heading">{editing ? t("admin.articles.titleEdit") : t("admin.articles.titleNew")}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="font-body text-sm">{t("admin.articles.titleLabel")}</Label><Input value={form.title} onChange={(e) => update("title", e.target.value)} className="mt-1 rounded-xl" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="font-body text-sm">{t("admin.articles.categoryLabel")}</Label>
                <Select onValueChange={(v) => update("category", v)} value={form.category}><SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder={t("admin.articles.choose")} /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
              </div>
              <div><Label className="font-body text-sm">{t("admin.articles.publishDate")}</Label><Input type="date" value={form.publish_date ? moment(form.publish_date).format("YYYY-MM-DD") : ""} onChange={(e) => update("publish_date", e.target.value)} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label className="font-body text-sm">{t("admin.articles.author")}</Label><Input value={form.author} onChange={(e) => update("author", e.target.value)} className="mt-1 rounded-xl" /></div>
            <div>
              <Label className="font-body text-sm">{t("admin.articles.coverImage")}</Label>
              <div className="mt-1 flex items-center gap-3">
                {form.image_url && <img src={form.image_url} alt="" className="w-20 h-14 rounded-lg object-cover" />}
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading} className="rounded-xl font-body"><Upload className="w-4 h-4 mr-1.5" /> {uploading ? t("admin.articles.uploading") : form.image_url ? t("admin.articles.change") : t("admin.articles.upload")}</Button>
                {form.image_url && <button type="button" onClick={() => update("image_url", "")} className="text-gray-400 hover:text-red-400" aria-label={t("admin.articles.removeImg")}><X className="w-4 h-4" /></button>}
              </div>
              <Input value={form.image_url} onChange={(e) => update("image_url", e.target.value)} placeholder={t("admin.articles.orUrl")} className="mt-2 rounded-xl text-sm" />
            </div>
            <div><Label className="font-body text-sm">{t("admin.articles.excerpt")}</Label><Textarea value={form.excerpt} onChange={(e) => update("excerpt", e.target.value)} rows={2} className="mt-1 rounded-xl" /></div>
            <div>
              <div className="flex items-center justify-between"><Label className="font-body text-sm">{t("admin.articles.content")}</Label><button type="button" onClick={() => setPreview((p) => !p)} className="text-xs text-synapse-spark font-body hover:underline">{preview ? t("admin.articles.editBack") : t("admin.articles.preview")}</button></div>
              {preview ? (
                <div className="mt-1 min-h-[200px] p-4 rounded-xl border border-gray-200 prose prose-sm max-w-none font-body text-synapse-slate"><ReactMarkdown>{form.content || t("admin.articles.previewEmpty")}</ReactMarkdown></div>
              ) : (
                <Textarea value={form.content} onChange={(e) => update("content", e.target.value)} rows={8} className="mt-1 rounded-xl font-mono text-sm" />
              )}
            </div>
            <div><Label className="font-body text-sm">{t("admin.articles.tagsLabel")}</Label><Input value={form.tags} onChange={(e) => update("tags", e.target.value)} className="mt-1 rounded-xl" /></div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-body cursor-pointer"><input type="checkbox" checked={form.is_published} onChange={(e) => update("is_published", e.target.checked)} className="rounded" /> {t("admin.articles.publishedCheck")}</label>
              <label className="flex items-center gap-2 text-sm font-body cursor-pointer"><input type="checkbox" checked={form.is_featured} onChange={(e) => update("is_featured", e.target.checked)} className="rounded" /> {t("admin.articles.featuredCheck")}</label>
            </div>
            <Button onClick={save} disabled={saving} className="w-full bg-synapse-deep text-white rounded-xl font-body">{saving ? t("admin.articles.saving") : t("admin.articles.save")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}