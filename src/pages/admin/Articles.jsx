import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Search, Edit3, Trash2, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";

const categories = ["Actualités", "Événements", "Recherche", "Éducation", "Santé"];
const emptyForm = { title: "", category: "", excerpt: "", content: "", author: "", tags: "", is_published: true, is_featured: false, publish_date: "" };

export default function AdminArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => base44.entities.Article.list("-created_date", 100).then((d) => { setArticles(d); setLoading(false); });
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const openNew = () => { setForm(emptyForm); setEditing(null); setDialogOpen(true); };
  const openEdit = (a) => { setForm({ ...a }); setEditing(a.id); setDialogOpen(true); };

  const save = async () => {
    if (!form.title || !form.category) { toast({ title: "Titre et catégorie requis", variant: "destructive" }); return; }
    setSaving(true);
    if (editing) await base44.entities.Article.update(editing, form);
    else await base44.entities.Article.create(form);
    toast({ title: editing ? "Article mis à jour" : "Article créé" });
    setDialogOpen(false);
    setSaving(false);
    load();
  };

  const remove = async (id) => {
    if (!confirm("Supprimer cet article ?")) return;
    await base44.entities.Article.delete(id);
    load();
  };

  const togglePublish = async (a) => {
    await base44.entities.Article.update(a.id, { is_published: !a.is_published });
    load();
  };

  const filtered = articles.filter((a) => !search || a.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">Articles</h2>
          <p className="text-gray-500 text-sm font-body">{articles.filter(a => a.is_published).length} publié(s)</p>
        </div>
        <Button onClick={openNew} className="bg-synapse-deep text-white rounded-xl font-body">
          <Plus className="w-4 h-4 mr-1.5" /> Nouvel article
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
              {a.image_url && <img src={a.image_url} alt={a.title} className="w-16 h-14 rounded-lg object-cover shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-synapse-deep font-body truncate">{a.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs bg-synapse-linen text-synapse-slate px-2 py-0.5 rounded-full font-body">{a.category}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-body ${a.is_published ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{a.is_published ? "Publié" : "Brouillon"}</span>
                  <span className="text-xs text-gray-400 font-body">{moment(a.created_date).format("DD/MM/YY")}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => togglePublish(a)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors">
                  {a.is_published ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
                </button>
                <button onClick={() => openEdit(a)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 flex items-center justify-center transition-colors">
                  <Edit3 className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => remove(a.id)} className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-red-50 flex items-center justify-center transition-colors">
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 font-body">Aucun article</div>}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editing ? "Modifier l'article" : "Nouvel article"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="font-body text-sm">Titre *</Label>
              <Input value={form.title} onChange={(e) => update("title", e.target.value)} className="mt-1 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="font-body text-sm">Catégorie *</Label>
                <Select onValueChange={(v) => update("category", v)} value={form.category}>
                  <SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="Choisir" /></SelectTrigger>
                  <SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="font-body text-sm">Auteur</Label>
                <Input value={form.author} onChange={(e) => update("author", e.target.value)} className="mt-1 rounded-xl" />
              </div>
            </div>
            <div>
              <Label className="font-body text-sm">Extrait</Label>
              <Textarea value={form.excerpt} onChange={(e) => update("excerpt", e.target.value)} rows={2} className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="font-body text-sm">Contenu (Markdown)</Label>
              <Textarea value={form.content} onChange={(e) => update("content", e.target.value)} rows={8} className="mt-1 rounded-xl font-mono text-sm" />
            </div>
            <div>
              <Label className="font-body text-sm">Tags (séparés par des virgules)</Label>
              <Input value={form.tags} onChange={(e) => update("tags", e.target.value)} className="mt-1 rounded-xl" />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-body cursor-pointer">
                <input type="checkbox" checked={form.is_published} onChange={(e) => update("is_published", e.target.checked)} className="rounded" />
                Publié
              </label>
              <label className="flex items-center gap-2 text-sm font-body cursor-pointer">
                <input type="checkbox" checked={form.is_featured} onChange={(e) => update("is_featured", e.target.checked)} className="rounded" />
                À la une
              </label>
            </div>
            <Button onClick={save} disabled={saving} className="w-full bg-synapse-deep text-white rounded-xl font-body">
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}