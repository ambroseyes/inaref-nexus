import React, { useState, useEffect } from "react";
import { insertAppointment, getServices, getTherapistsForServiceRdv, getTherapists } from "@/lib/supabaseApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Calendar, CheckCircle, Phone, Clock, MapPin, CalendarDays, FileText } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";
import CalendlyWidget from "@/components/appointment/CalendlyWidget";

const FALLBACK_SERVICES = [
  "Consultations externes", "Soins infirmiers", "Neurologie Adulte - Consultation",
  "Neuromodulation", "Neurologie Pédiatrique - Consultation", "Kinésithérapie adulte et gériatrique",
  "Kinésithérapie pédiatrique", "Psychomotricité", "Orthophonie", "Mécanothérapie"
];

export default function Appointment() {
  // Read pre-fill params from URL (e.g. from "Prendre RDV avec ce praticien" on service page)
  const urlParams = new URLSearchParams(window.location.search);
  const prefillService = urlParams.get("service") || "";
  const prefillTherapistId = urlParams.get("therapist_id") || "";
  const prefillTherapistName = urlParams.get("therapist_name") || "";

  const [form, setForm] = useState({
    civility: "",
    patient_name: "",
    patient_email: "",
    patient_phone: "",
    service_id: "",
    service: prefillService,
    therapist_id: prefillTherapistId,
    preferred_date: "",
    preferred_time_slot: "",
    notes: prefillTherapistName ? `Praticien souhaité : ${prefillTherapistName}` : "",
  });
  const [mode, setMode] = useState("calendly");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [therapists, setTherapists] = useState([]); // filtered by selected service
  const [allTherapists, setAllTherapists] = useState([]); // fallback full list
  const { toast } = useToast();

  useEffect(() => {
    getServices().then((d) => setServices(d || [])).catch(() => {});
    getTherapists().then((d) => setAllTherapists(d || [])).catch(() => {});
  }, []);

  // When a service is selected, fetch only the confirmed therapists for that service
  useEffect(() => {
    if (!form.service_id) {
      setTherapists([]);
      return;
    }
    getTherapistsForServiceRdv(form.service_id)
      .then((d) => setTherapists(d || []))
      .catch(() => setTherapists([]));
  }, [form.service_id]);

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_name || !form.patient_phone || (!form.service_id && !form.service)) {
      toast({ title: "Champs requis", description: "Veuillez remplir votre nom, téléphone et le service souhaité.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const payload = {
      patient_name: form.patient_name.trim(),
      patient_phone: form.patient_phone.trim(),
      patient_email: form.patient_email?.trim() || null,
      service: form.service || form.service_id || "",
      service_id: form.service_id || null,
      therapist_id: form.therapist_id || null,
      preferred_date: form.preferred_date || null,
      preferred_time_slot: form.preferred_time_slot || null,
      notes: form.notes?.trim() || null,
      status: "pending",
    };
    try {
      await insertAppointment(payload);
      setSubmitted(true);
    } catch (err) {
      toast({ title: "Erreur", description: err.message || "Une erreur est survenue. Veuillez réessayer.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-synapse-linen">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-md mx-auto px-6">
          <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="font-heading text-3xl font-bold text-synapse-deep">Demande envoyée</h2>
          <p className="text-synapse-slate text-lg mt-4 font-body">Votre demande de rendez-vous a été enregistrée. Notre équipe vous contactera dans les plus brefs délais pour confirmer votre rendez-vous.</p>
          <a href="tel:+237657751413">
            <Button variant="outline" className="mt-6 rounded-full font-body">
              <Phone className="w-4 h-4 mr-2" /> Appeler pour confirmation rapide
            </Button>
          </a>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <PageBanner variant="appointment">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Rendez-vous</span>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white mt-4">Prendre rendez-vous</h1>
          <p className="text-white/70 text-lg mt-4 font-body">Remplissez le formulaire ci-dessous pour demander un rendez-vous avec nos spécialistes.</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-5xl mx-auto px-6">

          {/* Booking mode toggle */}
          {(() => {
            const [mode, setMode] = React.useState("calendly");
            return (
              <>
                <div className="flex justify-center mb-10">
                  <div className="inline-flex bg-white rounded-2xl p-1.5 shadow-sm gap-1">
                    <button
                      onClick={() => setMode("calendly")}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold font-body transition-all ${
                        mode === "calendly" ? "bg-synapse-deep text-white shadow-sm" : "text-synapse-slate hover:text-synapse-deep"
                      }`}
                    >
                      <CalendarDays className="w-4 h-4" /> Réserver en ligne
                    </button>
                    <button
                      onClick={() => setMode("form")}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold font-body transition-all ${
                        mode === "form" ? "bg-synapse-deep text-white shadow-sm" : "text-synapse-slate hover:text-synapse-deep"
                      }`}
                    >
                      <FileText className="w-4 h-4" /> Formulaire de demande
                    </button>
                  </div>
                </div>

                {mode === "calendly" ? (
                  <div className="max-w-3xl mx-auto">
                    <CalendlyWidget />
                  </div>
                ) : (
                  <div className="grid lg:grid-cols-3 gap-12">
            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-sm space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Civilité</Label>
                    <Select onValueChange={(v) => update("civility", v)}>
                      <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                      <SelectContent>
                        {["M.", "Mme", "Mx", "Mlle", "Dr.", "Prof."].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Nom complet *</Label>
                    <Input value={form.patient_name} onChange={(e) => update("patient_name", e.target.value)} placeholder="Votre nom et prénom" className="mt-1.5 rounded-xl h-12" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Email</Label>
                    <Input type="email" value={form.patient_email} onChange={(e) => update("patient_email", e.target.value)} placeholder="email@exemple.com" className="mt-1.5 rounded-xl h-12" />
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Téléphone *</Label>
                    <Input value={form.patient_phone} onChange={(e) => update("patient_phone", e.target.value)} placeholder="+237 6XX XXX XXX" className="mt-1.5 rounded-xl h-12" />
                  </div>
                </div>
                <div>
                  <Label className="font-body text-sm font-medium text-synapse-deep">Service souhaité *</Label>
                  <Select
                    onValueChange={(v) => {
                      const svc = services.find((s) => s.id === v);
                      update("service_id", v);
                      update("service", svc?.name || v);
                      update("therapist_id", ""); // reset therapist when service changes
                    }}
                    defaultValue={form.service_id || undefined}
                  >
                    <SelectTrigger className="mt-1.5 rounded-xl h-12">
                      <SelectValue placeholder={prefillService || "Choisir un service"} />
                    </SelectTrigger>
                    <SelectContent>
                      {(services.length > 0 ? services : FALLBACK_SERVICES.map((s) => ({ id: s, name: s }))).map((s) => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Therapist selector: shows only confirmed practitioners for the selected service */}
                <div>
                  <Label className="font-body text-sm font-medium text-synapse-deep">
                    Praticien souhaité{" "}
                    <span className="text-gray-400 font-normal">(optionnel)</span>
                  </Label>
                  {form.service_id && therapists.length === 0 ? (
                    <p className="mt-1.5 text-xs text-synapse-slate font-body py-3 px-3 bg-synapse-linen rounded-xl">
                      Aucun praticien confirmé pour ce service — notre équipe vous orientera lors de la confirmation.
                    </p>
                  ) : (
                    <Select
                      onValueChange={(v) => update("therapist_id", v)}
                      defaultValue={prefillTherapistId || undefined}
                    >
                      <SelectTrigger className="mt-1.5 rounded-xl h-12">
                        <SelectValue placeholder={prefillTherapistName || "Aucune préférence"} />
                      </SelectTrigger>
                      <SelectContent>
                        {(form.service_id ? therapists : allTherapists).map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.title ? `${t.title} ` : ""}{t.full_name || t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Date souhaitée</Label>
                    <Input type="date" value={form.preferred_date} onChange={(e) => update("preferred_date", e.target.value)} className="mt-1.5 rounded-xl h-12" />
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Créneau souhaité</Label>
                    <Select onValueChange={(v) => update("preferred_time_slot", v)}>
                      <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder="Choisir un créneau" /></SelectTrigger>
                      <SelectContent>
                        {["08h-09h", "09h-10h", "10h-11h", "11h-12h", "14h-15h", "15h-16h", "16h-17h"].map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="font-body text-sm font-medium text-synapse-deep">Notes complémentaires</Label>
                  <Textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Décrivez brièvement votre situation..." rows={4} className="mt-1.5 rounded-xl" />
                </div>
                <Button type="submit" disabled={loading} size="lg" className="w-full bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-xl h-14 text-base font-body">
                  {loading ? "Envoi en cours..." : "Envoyer la demande de rendez-vous"}
                </Button>
              </form>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-heading text-lg font-semibold text-synapse-deep mb-4">Informations pratiques</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-synapse-deep font-body">Téléphone</p>
                      <a href="tel:+237657751413" className="text-sm text-synapse-slate hover:text-[#00D1FF] font-body">(+237) 657 751 413</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-synapse-deep font-body">Horaires</p>
                      <p className="text-sm text-synapse-slate font-body">Lun-Ven : 8h-17h</p>
                      <p className="text-sm text-synapse-slate font-body">Sam : 8h-13h</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-synapse-deep font-body">Adresse</p>
                      <p className="text-sm text-synapse-slate font-body">Odza, Yaoundé, Cameroun</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-synapse-deep rounded-2xl p-6 text-white">
                <h3 className="font-heading text-lg font-semibold mb-2">Urgences</h3>
                <p className="text-white/70 text-sm font-body mb-4">En cas d'urgence, contactez-nous directement par téléphone.</p>
                <a href="tel:+237657751413">
                  <Button className="w-full bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-xl font-body">
                    <Phone className="w-4 h-4 mr-2" /> Appeler maintenant
                  </Button>
                </a>
              </div>
            </div>
                  </div>
                )}
          </>

        </div>
      </section>
    </>
  );
}