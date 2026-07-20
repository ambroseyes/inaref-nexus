import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { GraduationCap, ChevronRight, Search, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TrainingCard from "@/components/training/TrainingCard";

const BANNER = "https://images.unsplash.com/photo-1531545514256-140317613840?w=1600&q=80";
const categories = ["Tous", "Formation certifiante", "Séminaire", "Webinaire", "Atelier", "Module e-learning"];
const formats = ["Tous", "Présentiel", "En ligne", "Hybride"];

export default function TrainingCenter() {
  useSEO({
    title: "Centre de Formation INAREF — Cursus & Formations",
    description: "Catalogue des cursus, séminaires et webinaires de l'INAREF : formations certifiantes en thérapie manuelle, neurosciences cliniques et rééducation fonctionnelle pour les professionnels de santé.",
    canonical: "/centre-de-formation",
  });

  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("Tous");
  const [fmt, setFmt] = useState("Tous");

  useEffect(() => {
    base44.entities.Training.list("order", 100)
      .then((d) => {
        setTrainings((d || []).filter((t) => t.is_published !== false));
        setLoading(false);
      })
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
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "Centre de formation", url: "/centre-de-formation" }]} />

      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">Centre de formation</span>
        </div>
      </div>

      {/* Hero */}
      <section className="relative bg-synapse-deep py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src={BANNER} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-synapse-deep/70" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#00D1FF]/15 mx-auto flex items-center justify-center mb-6">
            <GraduationCap className="w-8 h-8 text-[#00D1FF]" />
          </div>
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Institut de formation</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4 leading-tight">Centre de Formation INAREF</h1>
          <p className="text-white/70 text-xl mt-6 leading-relaxed font-body max-w-2xl mx-auto">
            Cursus, séminaires et webinaires en neurosciences appliquées, rééducation fonctionnelle et thérapie manuelle — pour les professionnels de santé et thérapeutes.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 bg-synapse-linen border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Rechercher une formation..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl bg-white" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger className="w-full sm:w-52 rounded-xl bg-white"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c}>{c === "Tous" ? "Toutes catégories" : c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={fmt} onValueChange={setFmt}>
              <SelectTrigger className="w-full sm:w-40 rounded-xl bg-white"><SelectValue /></SelectTrigger>
              <SelectContent>
                {formats.map((f) => <SelectItem key={f} value={f}>{f === "Tous" ? "Tous formats" : f}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <GraduationCap className="w-12 h-12 text-synapse-slate/30 mx-auto mb-4" />
              <p className="text-synapse-slate font-body">Aucune formation ne correspond à votre recherche.</p>
            </div>
          ) : (
            <>
              <p className="text-synapse-slate text-sm font-body mb-6">{filtered.length} formation(s) disponible(s)</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((t, i) => (
                  <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.08 }} className="h-full">
                    <TrainingCard training={t} />
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-synapse-deep text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-3xl font-bold">Vous souhaitez organiser une formation sur mesure ?</h2>
          <p className="text-white/70 mt-4 font-body">Contactez notre équipe pédagogique pour concevoir un cursus adapté à votre structure.</p>
          <Link to="/contact" className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 bg-[#00D1FF] text-synapse-deep rounded-full font-semibold hover:bg-[#00D1FF]/90 transition-colors font-body">
            Contacter l'équipe <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}