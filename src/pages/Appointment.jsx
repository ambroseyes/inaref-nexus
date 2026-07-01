import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Calendar, CheckCircle, Phone, Clock, MapPin } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";

const services = [
  "Consultations externes", "Soins infirmiers", "Soins ambulatoires",
  "Neurologie Adulte - Consultation", "Neuromodulation", "Échographie vasculaire", "Neurophysiologie", "Diététique et neuronutrition",
  "Neurologie Pédiatrique - Consultation", "Unité d'EEG",
  "Kinésithérapie adulte et gériatrique", "Massothérapie", "Ergothérapie", "Mémoire et cognition",
  "Kinésithérapie pédiatrique", "Psychomotricité", "Orthophonie",
  "Kinésithérapie adulte", "Mécanothérapie"
];

export default function Appointment() {
  const [form, setForm] = useState({ civility: "", patient_name: "", patient_email: "", patient_phone: "", service: "", preferred_date: "", preferred_time: "", notes: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_name || !form.patient_phone || !form.service) {
      toast({ title: "Champs requis", description: "Veuillez remplir votre nom, téléphone et le service souhaité.", variant: "destructive" });
      return;
    }
    setLoading(true);
    await base44.entities.Appointment.create(form);
    setSubmitted(true);
    setLoading(false);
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
                  <Select onValueChange={(v) => update("service", v)}>
                    <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder="Choisir un service" /></SelectTrigger>
                    <SelectContent>
                      {services.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Date souhaitée</Label>
                    <Input type="date" value={form.preferred_date} onChange={(e) => update("preferred_date", e.target.value)} className="mt-1.5 rounded-xl h-12" />
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Heure souhaitée</Label>
                    <Input type="time" value={form.preferred_time} onChange={(e) => update("preferred_time", e.target.value)} className="mt-1.5 rounded-xl h-12" />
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
        </div>
      </section>
    </>
  );
}