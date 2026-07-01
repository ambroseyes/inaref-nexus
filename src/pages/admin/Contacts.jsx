import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Search, Mail, Phone, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";

const statusColors = {
  "Nouveau": "bg-blue-100 text-blue-700",
  "Contacté": "bg-amber-100 text-amber-700",
  "En cours": "bg-violet-100 text-violet-700",
  "Résolu": "bg-emerald-100 text-emerald-700",
  "Archivé": "bg-gray-100 text-gray-600",
};

const statuses = ["Nouveau", "Contacté", "En cours", "Résolu", "Archivé"];

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const { toast } = useToast();

  const load = () => base44.entities.Contact.list("-created_date", 100).then((d) => { setContacts(d); setLoading(false); });

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await base44.entities.Contact.update(id, { status });
    toast({ title: "Statut mis à jour" });
    load();
  };

  const toggleLead = async (id, current) => {
    await base44.entities.Contact.update(id, { is_lead: !current });
    load();
  };

  const filtered = contacts.filter((c) => {
    const matchSearch = !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()) || c.subject?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-synapse-deep">Contacts & CRM</h2>
        <p className="text-gray-500 text-sm font-body">{contacts.length} contact(s) | {contacts.filter(c => c.is_lead).length} lead(s)</p>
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
            {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-synapse-deep font-body">{c.name}</p>
                    {c.is_lead && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-body ${statusColors[c.status] || "bg-gray-100 text-gray-600"}`}>{c.status}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-1.5">
                    {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-xs text-[#00D1FF] font-body"><Mail className="w-3 h-3" /> {c.email}</a>}
                    {c.phone && <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-xs text-synapse-slate font-body"><Phone className="w-3 h-3" /> {c.phone}</a>}
                    <span className="text-xs text-gray-400 font-body">{moment(c.created_date).fromNow()}</span>
                  </div>
                  {c.subject && <p className="text-sm text-synapse-slate font-body mt-2"><span className="text-gray-400">Sujet :</span> {c.subject}</p>}
                  {c.message && <p className="text-sm text-gray-400 font-body mt-1 line-clamp-2">{c.message}</p>}
                </div>
                <div className="flex items-center gap-2 lg:shrink-0">
                  <button onClick={() => toggleLead(c.id, c.is_lead)} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${c.is_lead ? "bg-amber-100" : "bg-gray-100 hover:bg-amber-50"}`}>
                    <Star className={`w-4 h-4 ${c.is_lead ? "text-amber-500 fill-amber-500" : "text-gray-400"}`} />
                  </button>
                  <Select onValueChange={(v) => updateStatus(c.id, v)} defaultValue={c.status}>
                    <SelectTrigger className="h-8 text-xs rounded-lg w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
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