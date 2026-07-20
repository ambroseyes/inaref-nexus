import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Briefcase, MapPin, Clock, Mail, ArrowRight, Heart, GraduationCap, Users } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Button } from "@/components/ui/button";

const jobs = [
  { title: "Neurologue adulte", type: "CDI", dept: "Neurologie Adulte", location: "Yaoundé", desc: "Consultations, suivi des pathologies neurologiques et encadrement de l'équipe pluridisciplinaire." },
  { title: "Kinésithérapeute rééducateur", type: "CDI", dept: "Rééducation Adulte", location: "Yaoundé", desc: "Prise en charge fonctionnelle des patients neurologiques et ostéoarticulaires." },
  { title: "Ergothérapeute", type: "CDI", dept: "Rééducation Adulte", location: "Yaoundé", desc: "Réadaptation et réinsertion socio-professionnelle des patients en perte d'autonomie." },
  { title: "Psychomotricien(ne)", type: "CDI", dept: "Rééducation Pédiatrique", location: "Yaoundé", desc: "Accompagnement des enfants présentant des troubles du développement neurologique." },
  { title: "Secrétaire médical(e)", type: "CDI", dept: "Administration", location: "Yaoundé", desc: "Accueil des patients, gestion des rendez-vous et coordination des dossiers médicaux." },
  { title: "Technicien(ne) de laboratoire", type: "CDD", dept: "Services Médico-Techniques", location: "Yaoundé", desc: "Analyses biologiques spécialisées pour le diagnostic et le suivi neurologique." },
];

const benefits = [
  { icon: Heart, title: "Soins de qualité", desc: "Accès aux soins INAREF pour vous et votre famille." },
  { icon: GraduationCap, title: "Formation continue", desc: "Séminaires, webinaires et certifications à l'INAREF et à l'international." },
  { icon: Users, title: "Esprit d'équipe", desc: "Une approche pluridisciplinaire et collaborative au quotidien." },
];

export default function Careers() {
  useSEO({ title: "Carrières — Rejoignez l'INAREF", description: "Postes cliniques et administratifs ouverts à l'INAREF. Rejoignez un centre d'excellence en neurosciences et rééducation à Yaoundé.", canonical: "/careers" });
  return (
    <>
      <PageBanner variant="doctors">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Carrières</span>
          </div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Carrières</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">Rejoignez un centre d'excellence en neurosciences et rééducation fonctionnelle. Plusieurs postes cliniques et administratifs sont à pourvoir.</p>
        </div>
      </PageBanner>

      {/* Why join */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Pourquoi nous rejoindre</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Travailler à l'INAREF</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-7 text-center">
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep mx-auto flex items-center justify-center mb-5"><b.icon className="w-7 h-7 text-[#00D1FF]" /></div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{b.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 font-body">{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Open positions */}
      <section className="py-16 lg:py-20 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Postes ouverts</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Offres d'emploi</h2>
          </div>
          <div className="space-y-4">
            {jobs.map((j, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 flex flex-col md:flex-row md:items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#00D1FF]/10 flex items-center justify-center shrink-0"><Briefcase className="w-6 h-6 text-[#00D1FF]" /></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-heading text-lg font-semibold text-synapse-deep">{j.title}</h3>
                    <span className="text-xs bg-synapse-deep text-white px-2 py-0.5 rounded-full font-body">{j.type}</span>
                  </div>
                  <p className="text-synapse-slate text-sm font-body mt-1">{j.desc}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-synapse-slate font-body">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#00D1FF]" /> {j.location}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#00D1FF]" /> {j.dept}</span>
                  </div>
                </div>
                <a href={`mailto:admissions@inaref.com?subject=Candidature — ${encodeURIComponent(j.title)}`}><Button className="bg-synapse-deep text-white rounded-full font-body shrink-0">Postuler <ArrowRight className="w-4 h-4" /></Button></a>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12 bg-white rounded-3xl border border-border/50 p-10">
            <Mail className="w-10 h-10 text-[#00D1FF] mx-auto mb-4" />
            <h3 className="font-heading text-2xl font-bold text-synapse-deep">Candidature spontanée</h3>
            <p className="text-synapse-slate font-body mt-2">Vous ne trouvez pas le poste vous correspondant ? Envoyez-nous votre candidature.</p>
            <a href="mailto:admissions@inaref.com?subject=Candidature spontanée"><Button className="mt-6 bg-synapse-deep text-white rounded-full font-body">Envoyer ma candidature</Button></a>
          </div>
        </div>
      </section>
    </>
  );
}