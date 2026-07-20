import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Microscope, FlaskConical, BookOpen, Beaker, Award, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Button } from "@/components/ui/button";

const axes = [
  { icon: Beaker, title: "Neurorééducation fonctionnelle", desc: "Évaluation et optimisation des protocoles de rééducation pour les pathologies neurologiques (AVC, Parkinson, SLA, Guillain-Barré)." },
  { icon: Microscope, title: "Neurosciences cliniques", desc: "Exploration du système nerveux (EEG, neurophysiologie) et diagnostic des affections neurodégénératives." },
  { icon: FlaskConical, title: "Handicap & vieillissement", desc: "Étude des conséquences fonctionnelles du vieillissement et des pathologies ostéoarticulaires en Afrique subsaharienne." },
  { icon: BookOpen, title: "Sensibilisation & éducation", desc: "Recherche appliquée en santé publique : sensibilisation aux maladies neurologiques et formation des professionnels." },
];

const trials = [
  { title: "Protocole de rééducation pluridisciplinaire post-AVC", phase: "Phase observationnelle", status: "En cours", desc: "Évaluation des gains fonctionnels chez les patients victimes d'AVC suivis en ambulatoire au centre INAREF." },
  { title: "Suivi neurophysiologique de l'épilepsie pédiatrique", phase: "Cohorte longitudinale", status: "Recrutement", desc: "Étude des profils EEG et de la réponse thérapeutique chez l'enfant épileptique à Yaoundé." },
  { title: "Qualité de vie des patients atteints de dystrophie musculaire de Duchenne", phase: "Étude transversale", status: "Analyse", desc: "Évaluation de l'impact social, scolaire et familial de la maladie de Duchenne au Cameroun." },
];

const publications = [
  { authors: "Équipe INAREF", year: "2024", title: "Prise en charge pluridisciplinaire de la dystrophie musculaire de Duchenne en Afrique subsaharienne : retours d'expérience.", journal: "Revue de neurorééducation" },
  { authors: "Équipe INAREF", year: "2024", title: "Séminaires et webinaires INAREF 2025 : structuration des objectifs de formation en neurosciences appliquées.", journal: "Cahiers de l'INAREF" },
  { authors: "Équipe INAREF", year: "2023", title: "Neuromodulation et rééducation fonctionnelle : état des lieux et perspectives en Afrique Centrale.", journal: "Journal de neurologie clinique" },
];

const statusClass = { "En cours": "bg-emerald-100 text-emerald-700", "Recrutement": "bg-amber-100 text-amber-700", "Analyse": "bg-blue-100 text-blue-700" };

export default function Research() {
  useSEO({ title: "Recherche & Publications | INAREF", description: "Contributions scientifiques, essais cliniques et publications de l'INAREF en neurosciences appliquées et rééducation fonctionnelle.", canonical: "/research" });
  return (
    <>
      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Recherche & Publications</span>
          </div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Recherche & Publications</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">Nos contributions scientifiques, essais cliniques et publications en neurosciences appliquées et rééducation fonctionnelle.</p>
        </div>
      </PageBanner>

      {/* Axes */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nos axes</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Axes de recherche</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {axes.map((a, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 2) * 0.1 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-7 flex gap-5">
                <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center shrink-0"><a.icon className="w-6 h-6 text-[#00D1FF]" /></div>
                <div><h3 className="font-heading text-lg font-semibold text-synapse-deep">{a.title}</h3><p className="text-synapse-slate text-sm mt-2 font-body leading-relaxed">{a.desc}</p></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical trials */}
      <section className="py-16 lg:py-20 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Essais cliniques</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Études en cours</h2>
          </div>
          <div className="space-y-4">
            {trials.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl border border-border/50 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs bg-[#00D1FF]/10 text-[#00D1FF] px-2 py-0.5 rounded-full font-body">{t.phase}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-body ${statusClass[t.status] || "bg-gray-100 text-gray-600"}`}>{t.status}</span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{t.title}</h3>
                <p className="text-synapse-slate text-sm mt-1 font-body">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Publications */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Publications</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Publications académiques</h2>
          </div>
          <div className="space-y-4 max-w-4xl mx-auto">
            {publications.map((p, i) => (
              <div key={i} className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-synapse-linen flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5 text-synapse-deep" /></div>
                <div className="flex-1">
                  <p className="font-heading font-semibold text-synapse-deep leading-snug">{p.title}</p>
                  <p className="text-synapse-slate text-sm font-body mt-1">{p.authors} · <span className="italic">{p.journal}</span> · {p.year}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/contact"><Button className="bg-synapse-deep text-white rounded-full font-body"><Award className="w-4 h-4 mr-1.5" /> Collaborer avec notre équipe <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
        </div>
      </section>
    </>
  );
}