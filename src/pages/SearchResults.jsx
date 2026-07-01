import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchAll } from "@/lib/supabaseApi";
import { Search, FileText, Stethoscope, User, ArrowRight, BookOpen } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import useSEO from "@/hooks/useSEO";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const staticConditions = [
  { title: "AVC - Accident Vasculaire Cérébral", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Maladie d'Alzheimer", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Maladie de Parkinson", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Sclérose Latérale Amyotrophique (SLA)", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Syndrome de Guillain-Barré", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Traumatismes crâniens", path: "/centre-de-connaissances", type: "Pathologie" },
  { title: "Kinésithérapie neurologique", path: "/services", type: "Thérapie" },
  { title: "Ergothérapie", path: "/services", type: "Thérapie" },
  { title: "Orthophonie", path: "/services", type: "Thérapie" },
  { title: "Neuromodulation", path: "/services", type: "Technique" },
  { title: "Neurophysiologie", path: "/services", type: "Technique" },
  { title: "Psychomotricité", path: "/services", type: "Thérapie" },
];

const CATEGORIES = ["Tous", "Services", "Médecins", "Articles"];

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [results, setResults] = useState({ services: [], therapists: [], articles: [] });
  const [loading, setLoading] = useState(false);

  // Debounce live-as-you-type search
  useEffect(() => {
    if (!query || query.length < 2) return;
    const t = setTimeout(() => { runSearch(query, activeCategory); }, 350);
    return () => clearTimeout(t);
  }, [query, activeCategory]);

  useSEO({
    title: query ? `Recherche : ${query}` : "Recherche",
    description: "Recherchez parmi les services médicaux, praticiens et articles publiés par l'INAREF.",
    canonical: "/recherche",
  });

  const runSearch = async (q, cat) => {
    if (!q || q.length < 2) return;
    setLoading(true);
    try {
      const data = await searchAll(q, cat);
      setResults(data || { services: [], therapists: [], articles: [] });
    } catch (_) {
      setResults({ services: [], therapists: [], articles: [] });
    }
    setLoading(false);
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) { setQuery(q); runSearch(q, activeCategory); }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
    runSearch(query, activeCategory);
  };

  const handleCategory = (cat) => {
    setActiveCategory(cat);
    if (query.length >= 2) runSearch(query, cat);
  };

  const matchedConditions = activeCategory === "Tous" || activeCategory === "Pathologies"
    ? staticConditions.filter((c) => query && c.title.toLowerCase().includes(query.toLowerCase()))
    : [];

  const { services = [], therapists = [], articles = [] } = results;
  const total = services.length + therapists.length + articles.length + matchedConditions.length;

  return (
    <div className="min-h-screen bg-synapse-linen">
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "Recherche", url: "/recherche" }]} />

      <PageBanner variant="search" className="py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-8">Recherche intelligente</h1>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" aria-hidden="true" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Service, médecin, pathologie, article..."
                aria-label="Rechercher sur INAREF"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12 font-body"
              />
            </div>
            <Button type="submit" className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-6 h-12 shrink-0">
              Rechercher
            </Button>
          </form>

          {/* Category filters */}
          {query.length >= 2 && (
            <div className="flex flex-wrap gap-2 mt-5 justify-center" role="group" aria-label="Filtrer par catégorie">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => handleCategory(c)}
                  className={`px-4 py-1.5 rounded-full text-sm font-body font-medium transition-colors ${activeCategory === c ? "bg-white text-synapse-deep" : "bg-white/10 text-white/80 hover:bg-white/20"}`}>
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </PageBanner>

      <section className="py-12 max-w-5xl mx-auto px-6" aria-label="Résultats de recherche">
        {!query ? (
          <div className="text-center py-20">
            <Search className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" aria-hidden="true" />
            <p className="text-synapse-slate font-body text-lg">Entrez un mot-clé pour commencer votre recherche</p>
          </div>
        ) : loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin mx-auto" role="status" aria-label="Chargement" />
          </div>
        ) : (
          <>
            <p className="text-synapse-slate font-body mb-8 text-sm" aria-live="polite">
              {total} résultat{total !== 1 ? "s" : ""} pour <strong className="text-synapse-deep">"{query}"</strong>
            </p>

            <div className="space-y-10">
              {matchedConditions.length > 0 && (
                <section aria-labelledby="conditions-heading">
                  <h2 id="conditions-heading" className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#00D1FF]" aria-hidden="true" /> Pathologies & Traitements
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {matchedConditions.map((c, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={c.path} className="flex items-center justify-between p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div>
                            <span className="text-xs text-[#00D1FF] font-body">{c.type}</span>
                            <p className="font-heading font-semibold text-synapse-deep text-sm">{c.title}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-synapse-slate group-hover:text-[#00D1FF] transition-colors" aria-hidden="true" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {services.length > 0 && (
                <section aria-labelledby="services-heading">
                  <h2 id="services-heading" className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-[#00D1FF]" aria-hidden="true" /> Services médicaux ({services.length})
                  </h2>
                  <div className="space-y-3">
                    {services.map((s, i) => (
                      <motion.div key={s.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/services/${s.id}`} className="flex items-center justify-between p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div>
                            <p className="font-heading font-semibold text-synapse-deep">{s.name || s.title}</p>
                            <p className="text-xs text-synapse-slate font-body">{s.category || s.department}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-synapse-slate group-hover:text-[#00D1FF] transition-colors" aria-hidden="true" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {therapists.length > 0 && (
                <section aria-labelledby="doctors-heading">
                  <h2 id="doctors-heading" className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-[#00D1FF]" aria-hidden="true" /> Médecins & Thérapeutes ({therapists.length})
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {therapists.map((d, i) => (
                      <motion.div key={d.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/medecins/${d.id}`} className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          {d.photo_url ? (
                            <img src={d.photo_url} alt={`Photo de ${d.full_name}`} loading="lazy" className="w-10 h-10 rounded-full object-cover shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-synapse-linen flex items-center justify-center shrink-0" aria-hidden="true">
                              <User className="w-5 h-5 text-synapse-slate/40" />
                            </div>
                          )}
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
                <section aria-labelledby="articles-heading">
                  <h2 id="articles-heading" className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#00D1FF]" aria-hidden="true" /> Articles ({articles.length})
                  </h2>
                  <div className="space-y-3">
                    {articles.map((a, i) => (
                      <motion.div key={a.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/actualites/${a.id}`} className="flex items-start gap-4 p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          {a.image_url && (
                            <img src={a.image_url} alt={a.title} loading="lazy" className="w-16 h-14 rounded-lg object-cover shrink-0" />
                          )}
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
                  <Search className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" aria-hidden="true" />
                  <p className="text-synapse-slate font-body text-lg">Aucun résultat trouvé pour "{query}"</p>
                  <p className="text-synapse-slate/70 font-body text-sm mt-2">Essayez d'autres mots-clés ou consultez nos rubriques.</p>
                  <nav className="mt-6 flex gap-4 justify-center" aria-label="Suggestions de navigation">
                    <Link to="/services" className="text-sm text-synapse-deep font-body underline">Tous les services</Link>
                    <Link to="/medecins" className="text-sm text-synapse-deep font-body underline">Notre équipe</Link>
                    <Link to="/faq" className="text-sm text-synapse-deep font-body underline">FAQ</Link>
                    <Link to="/contact" className="text-sm text-synapse-deep font-body underline">Contact</Link>
                  </nav>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}