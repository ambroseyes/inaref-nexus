import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ChevronRight, FileText, ClipboardList, Download, Clock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

const guides = [
  { icon: ClipboardList, title: "Avant votre consultation", desc: "Apportez vos documents médicaux, ordonnances, résultats d'examens et la liste de vos traitements en cours.", items: ["Carte d'identité / carnet de santé", "Ordonnances et comptes-rendus antérieurs", "Imagerie médicale (IRM, scanner, EEG)", "Liste des médicaments en cours"] },
  { icon: Clock, title: "Le jour du rendez-vous", desc: "Présentez-vous 15 minutes en avance à l'accueil pour finaliser votre dossier d'admission.", items: ["Arrivée 15 min avant l'heure prévue", "Présentation à l'accueil — Odza, Yaoundé", "Prévoir une personne accompagnante si besoin", "Tenue confortable pour la rééducation"] },
  { icon: FileText, title: "Préparation à la rééducation", desc: "Préparez votre parcours de soins avec nos recommandations pratiques pour optimiser vos séances.", items: ["Vêtements amples et chaussures plates", "Gourde d'eau et collation légère", "Carnet de suivi des progrès", "Coordonnées de votre médecin traitant"] },
];

const documents = [
  { title: "Fiche d'admission patient", desc: "Formulaire à compléter avant votre arrivée au centre.", type: "PDF" },
  { title: "Livret d'accueil", desc: "Présentation du centre, des services et du parcours patient.", type: "PDF" },
  { title: "Guide de préparation à la consultation neurologique", desc: "Checklist des documents et informations à préparer.", type: "PDF" },
  { title: "Consentement éclairé — soins de rééducation", desc: "Document d'information sur les protocoles de soins.", type: "PDF" },
];

export default function PatientResources() {
  useSEO({ title: "Ressources patients — Guides & formulaires | INAREF", description: "Documents à télécharger, formulaire d'admission et guides de préparation pour votre prise en charge à l'INAREF.", canonical: "/patient-resources" });
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", reason: "" });
  const [saving, setSaving] = useState(false);
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) { toast({ title: "Nom et téléphone requis", variant: "destructive" }); return; }
    setSaving(true);
    try {
      await base44.entities.Contact.create({ name: form.name, email: form.email, phone: form.phone, subject: "Demande d'admission patient", message: form.reason, source: "Site web", status: "Nouveau" });
      toast({ title: "Demande envoyée", description: "Notre équipe vous recontactera pour finaliser votre admission." });
      setForm({ name: "", email: "", phone: "", reason: "" });
    } catch {
      toast({ title: "Erreur", description: "Veuillez réessayer.", variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <>
      <PageBanner variant="journey">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Ressources patients</span>
          </div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Ressources patients</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">Documents, formulaires et guides pour préparer sereinement votre prise en charge à l'INAREF.</p>
        </div>
      </PageBanner>

      {/* Prep guides */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Guides de préparation</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Préparez votre rendez-vous</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {guides.map((g, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-7">
                <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center mb-5"><g.icon className="w-6 h-6 text-[#00D1FF]" /></div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{g.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 font-body">{g.desc}</p>
                <ul className="mt-4 space-y-2">
                  {g.items.map((it) => (
                    <li key={it} className="flex items-start gap-2 text-sm text-synapse-slate font-body">
                      <CheckCircle className="w-4 h-4 text-[#00D1FF] shrink-0 mt-0.5" /> {it}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Intake form */}
      <section className="py-16 lg:py-20 bg-synapse-linen">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Formulaire d'admission</span>
            <h2 className="font-heading text-3xl font-bold text-synapse-deep mt-3">Demande d'admission patient</h2>
            <p className="text-synapse-slate font-body mt-3">Complétez ce formulaire pour amorcer votre prise en charge. Notre équipe vous recontactera.</p>
          </div>
          <form onSubmit={submit} className="bg-white rounded-3xl border border-border/50 shadow-sm p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="font-body text-sm">Nom complet *</Label><Input value={form.name} onChange={(e) => upd("name", e.target.value)} className="mt-1 rounded-xl" /></div>
              <div><Label className="font-body text-sm">Téléphone *</Label><Input value={form.phone} onChange={(e) => upd("phone", e.target.value)} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label className="font-body text-sm">Email</Label><Input type="email" value={form.email} onChange={(e) => upd("email", e.target.value)} className="mt-1 rounded-xl" /></div>
            <div><Label className="font-body text-sm">Motif de la demande</Label><Textarea value={form.reason} onChange={(e) => upd("reason", e.target.value)} rows={4} placeholder="Décrivez brièvement votre situation ou le service souhaité..." className="mt-1 rounded-xl" /></div>
            <Button type="submit" disabled={saving} className="w-full bg-synapse-deep text-white rounded-xl font-body">{saving ? "Envoi..." : "Envoyer ma demande"}</Button>
          </form>
        </div>
      </section>

      {/* Documents */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Documents</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Documents à télécharger</h2>
            <p className="text-synapse-slate font-body mt-3">Demandez l'accès à nos documents d'information et formulaires officiels.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {documents.map((d, i) => (
              <div key={i} className="bg-white rounded-2xl border border-border/50 shadow-sm p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#00D1FF]/10 flex items-center justify-center shrink-0"><FileText className="w-6 h-6 text-[#00D1FF]" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><p className="font-heading font-semibold text-synapse-deep">{d.title}</p><span className="text-[10px] bg-synapse-linen text-synapse-slate px-1.5 py-0.5 rounded font-body">{d.type}</span></div>
                  <p className="text-synapse-slate text-sm font-body mt-0.5">{d.desc}</p>
                </div>
                <Link to="/contact"><Button variant="outline" className="rounded-xl font-body shrink-0"><Download className="w-4 h-4 mr-1.5" /> Demander</Button></Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}