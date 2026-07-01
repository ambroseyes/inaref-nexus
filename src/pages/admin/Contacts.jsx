import React, { useState, useEffect } from "react";
import { adminGetContacts, adminUpdateContact } from "@/lib/supabaseApi";
import { Search, Mail, Phone, Pencil, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";

const statusColors = {
  lead: "bg-blue-100 text-blue-700",
  contacted: "bg-amber-100 text-amber-700",
  converted: "bg-emerald-100 text-emerald-700",
  lost: "bg-gray-100 text-gray-600",
  pending: "bg-orange-100 text-orange-700",
  "in-progress": "bg-violet-100 text-violet-700",
  resolved: "bg-emerald-100 text-emerald-700",
};
const statusLabels = {
  lead: "Lead",
  contacted: "Contacté",
  converted: "Converti",
  lost: "Perdu",
  pending: "En attente",
  "in-progress": "En cours",
  resolved: "Résolu",
};
const statuses = ["pending", "in-progress", "resolved", "lead", "contacted", "converted", "lost"];

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editingNote, setEditingNote] = useState(null);
  const [noteValue, setNoteValue] = useState("");
  const { toast } = useToast();

  const load = () => {
    adminGetContacts(filterStatus !== "all" ? { status: filterStatus } : {})
      .then((d) => { setContacts(d || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  const updateStatus = async (id, status) => {
    await adminUpdateContact(id, { status });
    toast({ title: "Statut mis à jour" });
    load();
  };

  const saveNote = async (id) => {
    await adminUpdateContact(id, { notes: noteValue, last_contact_date: new Date().toISOString().split("T")[0] });
    setEditingNote(null);
    toast({ title: "Note enregistrée" });
    load();
  };

  const filtered = contacts.filter((c) => {
    return !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-synapse-deep">Contacts & CRM</h2>
        <p className="text-gray-500 text-sm font-body">{contacts.length} contact(s)</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" />
        </div>
        <Select onValueChange={setFilterStatus} defaultValue="all">
          <SelectTrigger className="w-full sm:w-44 rounded-xl"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            {statuses.map((s) => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400 font-body">Aucun contact trouvé</div>
          ) : filtered.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-synapse-deep font-body">{c.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-body ${statusColors[c.status] || "bg-gray-100 text-gray-600"}`}>{statusLabels[c.status] || c.status}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                    {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-xs text-[#00D1FF] font-body"><Mail className="w-3 h-3" /> {c.email}</a>}
                    {c.phone && <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-xs text-synapse-slate font-body"><Phone className="w-3 h-3" /> {c.phone}</a>}
                    <span className="text-xs text-gray-400 font-body">{moment(c.created_at).fromNow()}</span>
                    {c.last_contact_date && <span className="text-xs text-gray-400 font-body">Dernier contact : {moment(c.last_contact_date).format("DD/MM/YYYY")}</span>}
                  </div>
                  {/* Notes */}
                  {editingNote === c.id ? (
                    <div className="mt-2 flex items-center gap-2">
                      <Input value={noteValue} onChange={(e) => setNoteValue(e.target.value)} className="h-8 text-xs rounded-lg" placeholder="Ajouter une note..." />
                      <button onClick={() => saveNote(c.id)} className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center"><Check className="w-3.5 h-3.5 text-emerald-600" /></button>
                      <button onClick={() => setEditingNote(null)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center"><X className="w-3.5 h-3.5 text-gray-500" /></button>
                    </div>
                  ) : (
                    <div className="mt-1.5 flex items-center gap-2">
                      {c.notes && <p className="text-xs text-gray-500 font-body italic">{c.notes}</p>}
                      <button onClick={() => { setEditingNote(c.id); setNoteValue(c.notes || ""); }} className="text-xs text-[#00D1FF] flex items-center gap-1 font-body hover:underline">
                        <Pencil className="w-3 h-3" /> {c.notes ? "Modifier" : "Ajouter note"}
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 lg:shrink-0">
                  <Select onValueChange={(v) => updateStatus(c.id, v)} defaultValue={c.status}>
                    <SelectTrigger className="h-8 text-xs rounded-lg w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s} className="text-xs">{statusLabels[s]}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}