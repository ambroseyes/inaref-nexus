import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, FileText, Stethoscope, User, HelpCircle, ArrowRight, BookOpen } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const staticConditions = [
  { title: "AVC - Accident Vasculaire Cérébral", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Maladie d'Alzheimer", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Maladie de Parkinson", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Sclérose Latérale Amyotrophique (SLA)", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Dystrophie musculaire de Duchenne", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Syndrome de Guillain-Barré", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Traumatismes crâniens", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Kinésithérapie", path: "/services", type: "Thérapie" },
  { title: "Ergothérapie", path: "/services", type: "Thérapie" },
  { title: "Orthophonie", path: "/services", type: "Thérapie" },
  { title: "Neuromodulation", path: "/services", type: "Technique" },
  { title: "Neurophysiologie", path: "/services", type: "Technique" },
];

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [services, setServices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);

  const runSearch = async (q) => {
    if (!q || q.length < 2) return;
    setLoading(true);
    const [s, d, a] = await Promise.all([
      base44.entities.MedicalService.list("order", 50),
      base44.entities.Doctor.list("order", 50),
      base44.entities.Article.list("-created_date", 50),
    ]);
    setServices(s.filter((x) => x.title?.toLowerCase().includes(q.toLowerCase()) || x.description?.toLowerCase().includes(q.toLowerCase())));
    setDoctors(d.filter((x) => x.full_name?.toLowerCase().includes(q.toLowerCase()) || x.specialty?.toLowerCase().includes(q.toLowerCase())));
    setArticles(a.filter((x) => x.title?.toLowerCase().includes(q.toLowerCase()) || x.excerpt?.toLowerCase().includes(q.toLowerCase())));
    setLoading(false);
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) { setQuery(q); runSearch(q); }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
    runSearch(query);
  };

  const matchedConditions = staticConditions.filter((c) => query && c.title.toLowerCase().includes(query.toLowerCase()));
  const total = services.length + doctors.length + articles.length + matchedConditions.length;

  return (
    <div className="min-h-screen bg-synapse-linen">
      {/* Search header */}
      <PageBanner variant="search" className="py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-8">Recherche intelligente</h1>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
              <Input
                value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Service, médecin, pathologie, article..."
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12 font-body"
              />
            </div>
            <Button type="submit" className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-6 h-12 shrink-0">
              Rechercher
            </Button>
          </form>
        </div>
      </PageBanner>

      <section className="py-12 max-w-5xl mx-auto px-6">
        {!query ? (
          <div className="text-center py-20">
            <Search className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" />
            <p className="text-synapse-slate font-body text-lg">Entrez un mot-clé pour commencer votre recherche</p>
          </div>
        ) : loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <>
            <p className="text-synapse-slate font-body mb-8 text-sm">
              {total} résultat{total !== 1 ? "s" : ""} pour <strong className="text-synapse-deep">"{query}"</strong>
            </p>

            <div className="space-y-10">
              {matchedConditions.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#00D1FF]" /> Pathologies & Traitements
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {matchedConditions.map((c, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={c.path} className="flex items-center justify-between p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div>
                            <span className="text-xs text-[#00D1FF] font-body">{c.type}</span>
                            <p className="font-heading font-semibold text-synapse-deep text-sm">{c.title}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-synapse-slate group-hover:text-[#00D1FF] transition-colors" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {services.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-[#00D1FF]" /> Services médicaux ({services.length})
                  </h2>
                  <div className="space-y-3">
                    {services.map((s, i) => (
                      <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/services/${s.id}`} className="flex items-center justify-between p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div>
                            <p className="font-heading font-semibold text-synapse-deep">{s.title}</p>
                            <p className="text-xs text-synapse-slate font-body">{s.department}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-synapse-slate group-hover:text-[#00D1FF] transition-colors" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {doctors.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-[#00D1FF]" /> Médecins & Thérapeutes ({doctors.length})
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {doctors.map((d, i) => (
                      <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to="/medecins" className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div className="w-10 h-10 rounded-full bg-synapse-linen flex items-center justify-center shrink-0">
                            <User className="w-5 h-5 text-synapse-slate/40" />
                          </div>
                          <div>
                            <p className="font-heading font-semibold text-synapse-deep text-sm">{d.title ? `${d.title} ` : ""}{d.full_name}</p>
                            <p className="text-xs text-synapse-slate font-body">{d.specialty}</p>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {articles.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#00D1FF]" /> Articles ({articles.length})
                  </h2>
                  <div className="space-y-3">
                    {articles.map((a, i) => (
                      <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/actualites/${a.id}`} className="flex items-start gap-4 p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          {a.image_url && <img src={a.image_url} alt={a.title} className="w-16 h-14 rounded-lg object-cover shrink-0" />}
                          <div>
                            <span className="text-xs text-[#00D1FF] font-body">{a.category}</span>
                            <p className="font-heading font-semibold text-synapse-deep text-sm">{a.title}</p>
                            <p className="text-xs text-synapse-slate font-body line-clamp-1">{a.excerpt}</p>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {total === 0 && (
                <div className="text-center py-16">
                  <Search className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" />
                  <p className="text-synapse-slate font-body text-lg">Aucun résultat trouvé pour "{query}"</p>
                  <p className="text-synapse-slate/70 font-body text-sm mt-2">Essayez d'autres mots-clés ou contactez-nous directement.</p>
                  <div className="mt-6 flex gap-3 justify-center">
                    <Link to="/services" className="text-sm text-synapse-deep font-body underline">Tous les services</Link>
                    <Link to="/medecins" className="text-sm text-synapse-deep font-body underline">Notre équipe</Link>
                    <Link to="/contact" className="text-sm text-synapse-deep font-body underline">Nous contacter</Link>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}