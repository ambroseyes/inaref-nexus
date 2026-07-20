import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { GraduationCap, BookOpen, ChevronRight, Search, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TrainingCard from "@/components/training/TrainingCard";
import KnowledgeTopics from "@/components/knowledge/KnowledgeTopics";

const categories = ["Tous", "Formation certifiante", "Séminaire", "Webinaire", "Atelier", "Module e-learning"];
const formats = ["Tous", "Présentiel", "En ligne", "Hybride"];

export default function TrainingCenter() {
  useSEO({ title: "Centre de Connaissances & Formation — INAREF", description: "Ressources médicales sur les pathologies neurologiques et thérapies de rééducation, et catalogue des cursus, séminaires et webinaires de l'INAREF.", canonical: "/centre-de-formation" });

  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("Tous");
  const [fmt, setFmt] = useState("Tous");

  useEffect(() => {
    base44.entities.Training.list("order", 100)
      .then((d) => { setTrainings((d || []).filter((t) => t.is_published !== false)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = trainings.filter((t) => {
    const haystack = `${t.title} ${t.description || ""} ${t.instructor || ""}`.toLowerCase();
    const ms = !search || haystack.includes(search.toLowerCase());
    const mc = cat === "Tous" || t.category === cat;
    const mf = fmt === "Tous" || t.format === fmt;
    return ms && mc && mf;
  });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "Centre de connaissances & formation", url: "/centre-de-formation" }]} />

      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Connaissances & Formation</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#00D1FF]/15 flex items-center justify-center shrink-0"><GraduationCap className="w-7 h-7 text-[#00D1FF]" /></div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Centre de Connaissances & Formation</h1>
          </div>
          <p className="text-white/70 text-lg mt-5 font-body max-w-2xl">
            Informations médicales fiables sur les pathologies neurologiques et thérapies de rééducation, et catalogue de nos cursus, séminaires et webinaires pour professionnels de santé.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <a href="#connaissances" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 text-white rounded-full text-sm font-body font-medium hover:bg-white/20 transition-colors">
              <BookOpen className="w-4 h-4" /> Connaissances
            </a>
            <a href="#formations" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#00D1FF] text-synapse-deep rounded-full text-sm font-body font-semibold hover:bg-[#00D1FF]/90 transition-colors">
              <GraduationCap className="w-4 h-4" /> Formations
            </a>
          </div>
        </div>
      </PageBanner>

      <KnowledgeTopics />

      {/* Formations */}
      <section id="formations" className="py-16 lg:py-20 bg-synapse-linen scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-8">
            <GraduationCap className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">Cursus & Formations</h2>
            <span className="text-synapse-slate text-sm font-body">({filtered.length})</span>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Rechercher une formation..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl bg-white" />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={cat} onValueChange={setCat}>
                <SelectTrigger className="w-full sm:w-52 rounded-xl bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c === "Tous" ? "Toutes catégories" : c}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={fmt} onValueChange={setFmt}>
                <SelectTrigger className="w-full sm:w-40 rounded-xl bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>{formats.map((f) => <SelectItem key={f} value={f}>{f === "Tous" ? "Tous formats" : f}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-white border-t-synapse-deep rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <GraduationCap className="w-12 h-12 text-synapse-slate/30 mx-auto mb-4" />
              <p className="text-synapse-slate font-body">Aucune formation ne correspond à votre recherche.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.08 }} className="h-full">
                  <TrainingCard training={t} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-synapse-deep text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-3xl font-bold">Une question sur une formation ou une pathologie ?</h2>
          <p className="text-white/70 mt-4 font-body">Contactez notre équipe pour échanger sur nos cursus ou obtenir des informations médicales personnalisées.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-[#00D1FF] text-synapse-deep rounded-full font-body font-semibold hover:bg-[#00D1FF]/90 transition-colors">
              Contacter l'équipe <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-6 py-3 border border-white/30 text-white rounded-full font-body font-semibold hover:bg-white/10 transition-colors">
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}