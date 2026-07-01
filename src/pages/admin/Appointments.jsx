import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, Phone, Search, Filter, CheckCircle, Clock, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";

const statusColors = {
  "Demandé": "bg-amber-100 text-amber-700",
  "Trié": "bg-blue-100 text-blue-700",
  "Confirmé": "bg-emerald-100 text-emerald-700",
  "Suivi": "bg-violet-100 text-violet-700",
  "Annulé": "bg-red-100 text-red-700",
};

const statuses = ["Demandé", "Trié", "Confirmé", "Suivi", "Annulé"];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const { toast } = useToast();

  const load = () => {
    base44.entities.Appointment.list("-created_date", 100).then((d) => { setAppointments(d); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await base44.entities.Appointment.update(id, { status });
    toast({ title: "Statut mis à jour" });
    load();
  };

  const filtered = appointments.filter((a) => {
    const matchSearch = !search || a.patient_name?.toLowerCase().includes(search.toLowerCase()) || a.patient_phone?.includes(search) || a.service?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-synapse-deep">Rendez-vous</h2>
          <p className="text-gray-500 text-sm font-body">{appointments.length} demande(s) total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" />
        </div>
        <Select onValueChange={setFilterStatus} defaultValue="all">
          <SelectTrigger className="w-full sm:w-44 rounded-xl"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400 font-body">Aucun rendez-vous trouvé</div>
          ) : filtered.map((apt) => (
            <div key={apt.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                <div className="flex-1 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <p className="text-xs text-gray-400 font-body">Patient</p>
                    <p className="font-medium text-synapse-deep font-body">{apt.civility ? `${apt.civility} ` : ""}{apt.patient_name}</p>
                    <a href={`tel:${apt.patient_phone}`} className="flex items-center gap-1 text-xs text-[#00D1FF] font-body mt-0.5">
                      <Phone className="w-3 h-3" /> {apt.patient_phone}
                    </a>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-body">Service</p>
                    <p className="text-sm text-synapse-deep font-body">{apt.service}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-body">Date souhaitée</p>
                    <p className="text-sm text-synapse-deep font-body">{apt.preferred_date ? moment(apt.preferred_date).format("DD/MM/YYYY") : "—"} {apt.preferred_time || ""}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-body">Reçu le</p>
                    <p className="text-sm text-synapse-deep font-body">{moment(apt.created_date).format("DD/MM/YYYY à HH:mm")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 lg:shrink-0">
                  <span className={`text-xs px-3 py-1 rounded-full font-body font-medium ${statusColors[apt.status] || "bg-gray-100 text-gray-600"}`}>{apt.status}</span>
                  <Select onValueChange={(v) => updateStatus(apt.id, v)} defaultValue={apt.status}>
                    <SelectTrigger className="h-8 text-xs rounded-lg w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {apt.notes && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <p className="text-xs text-gray-400 font-body">Notes : <span className="text-gray-600">{apt.notes}</span></p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}