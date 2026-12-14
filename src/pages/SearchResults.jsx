import React, { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchAll } from "@/lib/api";
import { Search, FileText, Stethoscope, User, ArrowRight, BookOpen } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import useSEO from "@/hooks/useSEO";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

// Catégories de l'interface ; `?cat=` (posé par la barre de recherche du menu) est repris s'il est valide.
const CATEGORY_KEYS = ["Tous", "Services", "Médecins", "Articles"];

const CONDITION_PATHS = ["/centre-de-connaissances", "/centre-de-connaissances", "/centre-de-connaissances", "/centre-de-connaissances", "/centre-de-connaissances", "/centre-de-connaissances", "/services", "/services", "/services", "/services", "/services", "/services"];

const categoryFromUrl = (searchParams) => {
  const fromUrl = searchParams.get("cat");
  return CATEGORY_KEYS.includes(fromUrl) ? fromUrl : "Tous";
};

export default function SearchResults() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState(() => categoryFromUrl(searchParams));
  const [results, setResults] = useState({ services: [], therapists: [], articles: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const latestRequest = useRef(0);

  // Une nouvelle recherche lancée depuis la barre du menu change l'URL sans remonter la page : l'état suit l'URL.
  const urlQuery = searchParams.get("q") || "";
  const urlCategory = categoryFromUrl(searchParams);
  useEffect(() => { setQuery(urlQuery); setActiveCategory(urlCategory); }, [urlQuery, urlCategory]);

  // Seul déclencheur de recherche : l'état (query, activeCategory), initialisé depuis ?q=, modifié par la saisie et les filtres.
  useEffect(() => {
    if (!query || query.trim().length < 2) return;
    const timer = setTimeout(() => { runSearch(query, activeCategory); }, 350);
    return () => clearTimeout(timer);
  }, [query, activeCategory]);

  useSEO({
    title: query ? t("search.seoQuery", { query }) : t("search.seoTitleDefault"),
    description: t("search.seoDesc"),
    canonical: "/recherche",
  });

  const runSearch = async (q, cat) => {
    if (!q || q.trim().length < 2) return;
    const requestId = ++latestRequest.current; // seule la dernière requête met à jour l'écran
    setLoading(true);
    setError(null);
    try {
      const data = await searchAll(q, cat);
      if (requestId === latestRequest.current) setResults(data);
    } catch (err) {
      if (requestId === latestRequest.current) setError(err);
    }
    if (requestId === latestRequest.current) setLoading(false);
  };

  // La soumission reflète seulement la requête dans l'URL ; la recherche est lancée par l'effet temporisé.
  const handleSearch = (e) => { e.preventDefault(); setSearchParams(activeCategory === "Tous" ? { q: query } : { q: query, cat: activeCategory }); };

  const categoryLabels = t("search.categories");
  const staticConditions = t("search.staticConditions").map((c, i) => ({ ...c, path: CONDITION_PATHS[i] }));
  const matchedConditions = activeCategory === "Tous" || activeCategory === "Pathologies"
    ? staticConditions.filter((c) => query && c.title.toLowerCase().includes(query.toLowerCase()))
    : [];

  const { services = [], therapists = [], articles = [] } = results;
  const total = services.length + therapists.length + articles.length + matchedConditions.length;
  const categoryKeys = CATEGORY_KEYS;

  return (
    <div className="min-h-screen bg-synapse-linen">
      <BreadcrumbJsonLd items={[{ name: t("ui.home"), url: "/" }, { name: t("search.breadcrumb"), url: "/recherche" }]} />
      <PageBanner variant="search" className="py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-8">{t("search.title")}</h1>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" aria-hidden="true" />
              <Input value={query} maxLength={100} onChange={(e) => setQuery(e.target.value)} placeholder={t("search.placeholder")} aria-label={t("search.title")} className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12 font-body" />
            </div>
            <Button type="submit" className="bg-synapse-spark hover:bg-synapse-spark/90 text-synapse-deep font-semibold rounded-full px-6 h-12 shrink-0">{t("search.searchButton")}</Button>
          </form>
          {query.length >= 2 && (
            <div className="flex flex-wrap gap-2 mt-5 justify-center" role="group" aria-label={t("searchState.filterByCategory")}>
              {categoryKeys.map((c) => (
                <button key={c} onClick={() => setActiveCategory(c)} className={`px-4 py-1.5 rounded-full text-sm font-body font-medium transition-colors ${activeCategory === c ? "bg-white text-synapse-deep" : "bg-white/10 text-white/80 hover:bg-white/20"}`}>{categoryLabels[c]}</button>
              ))}
            </div>
          )}
        </div>
      </PageBanner>

      <section className="py-12 max-w-5xl mx-auto px-6" aria-label="Search results">
        {!query ? (
          <div className="text-center py-20"><Search className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" aria-hidden="true" /><p className="text-synapse-slate font-body text-lg">{t("search.enterKeyword")}</p></div>
        ) : loading ? (
          <div className="text-center py-20"><div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin mx-auto" role="status" aria-label={t("common.loading")} /></div>
        ) : error ? (
          <div className="text-center py-20" role="alert">
            <p className="text-synapse-slate font-body text-lg">{error.status === 429 ? t("searchState.tooManyRequests") : t("searchState.error")}</p>
            <Button type="button" onClick={() => runSearch(query, activeCategory)} className="mt-6 bg-synapse-deep text-white rounded-full px-6">{t("searchState.retry")}</Button>
          </div>
        ) : (
          <>
            <p className="text-synapse-slate font-body mb-8 text-sm" aria-live="polite">{t("search.resultsCount", { total })} <strong className="text-synapse-deep">"{query}"</strong></p>
            <div className="space-y-10">
              {matchedConditions.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-synapse-spark" aria-hidden="true" /> {t("search.conditionsHeading")}</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {matchedConditions.map((c, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={c.path} className="flex items-center justify-between p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div><span className="text-xs text-synapse-spark font-body">{c.type}</span><p className="font-heading font-semibold text-synapse-deep text-sm">{c.title}</p></div>
                          <ArrowRight className="w-4 h-4 text-synapse-slate group-hover:text-synapse-spark transition-colors" aria-hidden="true" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
              {services.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-synapse-spark" aria-hidden="true" /> {t("search.servicesHeading")} ({services.length})</h2>
                  <div className="space-y-3">
                    {services.map((s, i) => (
                      <motion.div key={s.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/services/${s.id}`} className="flex items-center justify-between p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          <div><p className="font-heading font-semibold text-synapse-deep">{s.name || s.title}</p><p className="text-xs text-synapse-slate font-body">{s.category || s.department}</p></div>
                          <ArrowRight className="w-4 h-4 text-synapse-slate group-hover:text-synapse-spark transition-colors" aria-hidden="true" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
              {therapists.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2"><User className="w-5 h-5 text-synapse-spark" aria-hidden="true" /> {t("search.doctorsHeading")} ({therapists.length})</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {therapists.map((d, i) => (
                      <motion.div key={d.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/medecins/${d.id}`} className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          {d.photo_url ? <img src={d.photo_url} alt={d.full_name} loading="lazy" className="w-10 h-10 rounded-full object-cover shrink-0" /> : <div className="w-10 h-10 rounded-full bg-synapse-linen flex items-center justify-center shrink-0" aria-hidden="true"><User className="w-5 h-5 text-synapse-slate/40" /></div>}
                          <div><p className="font-heading font-semibold text-synapse-deep text-sm">{d.title ? `${d.title} ` : ""}{d.full_name}</p><p className="text-xs text-synapse-slate font-body">{d.specialty}</p></div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
              {articles.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-synapse-spark" aria-hidden="true" /> {t("search.articlesHeading")} ({articles.length})</h2>
                  <div className="space-y-3">
                    {articles.map((a, i) => (
                      <motion.div key={a.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/actualites/${a.id}`} className="flex items-start gap-4 p-4 bg-white rounded-xl hover:shadow-md transition-all group">
                          {a.image_url && <img src={a.image_url} alt={a.title} loading="lazy" className="w-16 h-14 rounded-lg object-cover shrink-0" />}
                          <div><span className="text-xs text-synapse-spark font-body">{a.category}</span><p className="font-heading font-semibold text-synapse-deep text-sm">{a.title}</p><p className="text-xs text-synapse-slate font-body line-clamp-1">{a.excerpt}</p></div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
              {total === 0 && (
                <div className="text-center py-16">
                  <Search className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" aria-hidden="true" />
                  <p className="text-synapse-slate font-body text-lg">{t("search.noResults", { query })}</p>
                  <p className="text-synapse-slate/70 font-body text-sm mt-2">{t("search.noResultsHint")}</p>
                  <nav className="mt-6 flex gap-4 justify-center" aria-label="Navigation suggestions">
                    <Link to="/services" className="text-sm text-synapse-deep font-body underline">{t("search.allServices")}</Link>
                    <Link to="/medecins" className="text-sm text-synapse-deep font-body underline">{t("search.ourTeam")}</Link>
                    <Link to="/faq" className="text-sm text-synapse-deep font-body underline">{t("search.faq")}</Link>
                    <Link to="/contact" className="text-sm text-synapse-deep font-body underline">{t("search.contact")}</Link>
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