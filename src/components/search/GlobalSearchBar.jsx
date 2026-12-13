import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Stethoscope, User, FileText, ArrowRight, ChevronDown } from "lucide-react";
import { searchAll } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";

function useDebouncedValue(value, delay = 320) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const CATEGORY_KEYS = [
  { value: "Tous", icon: null },
  { value: "Services", icon: Stethoscope },
  { value: "Médecins", icon: User },
  { value: "Articles", icon: FileText },
];

export default function GlobalSearchBar({ onClose }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tous");
  const [catOpen, setCatOpen] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const debouncedQuery = useDebouncedValue(query);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const catRef = useRef(null);
  const categoryLabels = t("searchBar.categories");

  useEffect(() => { if (inputRef.current) inputRef.current.focus(); }, []);

  useEffect(() => {
    const handler = (e) => { if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 2) { setResults(null); setError(null); return; }
    let cancelled = false; // ignore une réponse devenue obsolète (requête ou catégorie changée entre-temps)
    setLoading(true);
    setError(null);
    searchAll(debouncedQuery, category)
      .then((data) => { if (!cancelled) { setResults(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setResults(null); setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [debouncedQuery, category, retryCount]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (query.trim().length >= 2) {
      const params = new URLSearchParams({ q: query.trim() });
      if (category !== "Tous") params.set("cat", category);
      navigate(`/recherche?${params.toString()}`);
      onClose?.();
    }
  };

  const goTo = (path) => { navigate(path); onClose?.(); };

  const { services = [], therapists = [], articles = [] } = results || {};
  const hasResults = services.length + therapists.length + articles.length > 0;
  const activeCat = CATEGORY_KEYS.find((c) => c.value === category);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative flex items-center bg-white border border-border rounded-2xl shadow-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#00D1FF]/40">
        <Search className="absolute left-4 w-5 h-5 text-synapse-slate/50 shrink-0 pointer-events-none" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchBar.placeholder")}
          aria-label={t("searchBar.ariaLabel")}
          className="flex-1 pl-12 pr-3 py-3.5 bg-transparent text-synapse-deep placeholder:text-synapse-slate/40 font-body text-base focus:outline-hidden"
        />
        <div ref={catRef} className="relative shrink-0 border-l border-border/60">
          <button type="button" onClick={() => setCatOpen((o) => !o)} className="flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-synapse-slate hover:text-synapse-deep transition-colors font-body whitespace-nowrap">
            {activeCat?.icon && <activeCat.icon className="w-3.5 h-3.5" />}
            {categoryLabels[activeCat?.value]}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catOpen ? "rotate-180" : ""}`} />
          </button>
          {catOpen && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-border rounded-xl shadow-xl z-10 overflow-hidden">
              {CATEGORY_KEYS.map((c) => (
                <button key={c.value} type="button" onClick={() => { setCategory(c.value); setCatOpen(false); }} className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body hover:bg-synapse-linen transition-colors text-left ${category === c.value ? "text-synapse-spark font-semibold bg-synapse-linen" : "text-synapse-deep"}`}>
                  {c.icon && <c.icon className="w-3.5 h-3.5 shrink-0" />}
                  {categoryLabels[c.value]}
                </button>
              ))}
            </div>
          )}
        </div>
        {query && (
          <button type="button" onClick={() => { setQuery(""); setResults(null); setError(null); }} aria-label={t("searchBar.clear")} className="px-3 text-synapse-slate/40 hover:text-synapse-slate transition-colors"><X className="w-4 h-4" /></button>
        )}
      </form>

      {query.length >= 2 && (
        <div className="mt-2 bg-white rounded-2xl shadow-2xl border border-border overflow-hidden">
          {loading && <div className="p-4 text-center"><div className="w-5 h-5 border-2 border-synapse-linen border-t-synapse-deep rounded-full animate-spin mx-auto" /></div>}
          {!loading && error && (
            <div className="p-4 text-center" role="alert">
              <p className="text-synapse-slate font-body text-sm">{error.status === 429 ? t("searchState.tooManyRequests") : t("searchState.error")}</p>
              <button type="button" onClick={() => setRetryCount((n) => n + 1)} className="mt-2 text-sm font-medium text-synapse-deep underline font-body">{t("searchState.retry")}</button>
            </div>
          )}
          {!loading && !error && !hasResults && results !== null && <p className="p-4 text-center text-synapse-slate/60 font-body text-sm">{t("searchBar.noResults", { query })}</p>}
          {!loading && !error && hasResults && (
            <div className="max-h-80 overflow-y-auto">
              {services.length > 0 && (
                <div>
                  <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-synapse-slate/50 font-body flex items-center gap-1.5"><Stethoscope className="w-3 h-3" /> {t("searchBar.servicesHeading")}</p>
                  <div className="divide-y divide-border/40">
                    {services.slice(0, 3).map((s) => (
                      <button key={s.id} onClick={() => goTo(`/services/${s.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-synapse-linen transition-colors text-left group">
                        <Stethoscope className="w-4 h-4 text-synapse-spark shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1"><p className="text-sm font-medium text-synapse-deep font-body truncate">{s.name || s.title}</p><p className="text-xs text-synapse-slate/60 font-body">{s.category || s.department}</p></div>
                        <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/30 group-hover:text-synapse-spark transition-colors shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {therapists.length > 0 && (
                <div>
                  <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-synapse-slate/50 font-body flex items-center gap-1.5"><User className="w-3 h-3" /> {t("searchBar.doctorsHeading")}</p>
                  <div className="divide-y divide-border/40">
                    {therapists.slice(0, 3).map((d) => (
                      <button key={d.id} onClick={() => goTo(`/medecins/${d.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-synapse-linen transition-colors text-left group">
                        {d.photo_url ? <img src={d.photo_url} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" /> : <User className="w-4 h-4 text-synapse-spark shrink-0" aria-hidden="true" />}
                        <div className="min-w-0 flex-1"><p className="text-sm font-medium text-synapse-deep font-body truncate">{d.title ? `${d.title} ` : ""}{d.full_name || d.name}</p><p className="text-xs text-synapse-slate/60 font-body">{d.specialty || d.specialty_category}</p></div>
                        <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/30 group-hover:text-synapse-spark transition-colors shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {articles.length > 0 && (
                <div>
                  <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-synapse-slate/50 font-body flex items-center gap-1.5"><FileText className="w-3 h-3" /> {t("searchBar.articlesHeading")}</p>
                  <div className="divide-y divide-border/40">
                    {articles.slice(0, 2).map((a) => (
                      <button key={a.id} onClick={() => goTo(`/actualites/${a.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-synapse-linen transition-colors text-left group">
                        <FileText className="w-4 h-4 text-synapse-spark shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1"><p className="text-sm font-medium text-synapse-deep font-body truncate">{a.title}</p><p className="text-xs text-synapse-slate/60 font-body">{a.category}</p></div>
                        <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/30 group-hover:text-synapse-spark transition-colors shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <button onClick={handleSubmit} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-synapse-linen hover:bg-synapse-deep hover:text-white transition-colors text-synapse-deep text-sm font-medium font-body border-t border-border/40">
            <Search className="w-4 h-4" /> {t("searchBar.seeAll", { query })} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}