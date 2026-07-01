import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Stethoscope, User, FileText, ArrowRight } from "lucide-react";
import { searchAll } from "@/lib/supabaseApi";

function useDebouncedValue(value, delay = 320) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function GlobalSearchBar({ onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebouncedValue(query);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) { setResults(null); return; }
    setLoading(true);
    searchAll(debouncedQuery, "Tous")
      .then((data) => { setResults(data); setLoading(false); })
      .catch(() => { setResults(null); setLoading(false); });
  }, [debouncedQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/recherche?q=${encodeURIComponent(query.trim())}`);
      onClose?.();
    }
  };

  const goTo = (path) => { navigate(path); onClose?.(); };

  const { services = [], therapists = [], articles = [] } = results || {};
  const hasResults = services.length + therapists.length + articles.length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-synapse-slate/50" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Service, médecin, pathologie, article…"
          aria-label="Rechercher sur INAREF"
          className="w-full pl-12 pr-12 h-13 py-3.5 bg-white border border-border rounded-2xl text-synapse-deep placeholder:text-synapse-slate/40 font-body text-base focus:outline-none focus:ring-2 focus:ring-[#00D1FF]/40 shadow-lg"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(""); setResults(null); }} aria-label="Effacer" className="absolute right-4 top-1/2 -translate-y-1/2 text-synapse-slate/40 hover:text-synapse-slate transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {/* Live results dropdown */}
      {query.length >= 2 && (
        <div className="mt-2 bg-white rounded-2xl shadow-2xl border border-border overflow-hidden">
          {loading && (
            <div className="p-4 text-center">
              <div className="w-5 h-5 border-2 border-synapse-linen border-t-synapse-deep rounded-full animate-spin mx-auto" />
            </div>
          )}

          {!loading && !hasResults && results !== null && (
            <p className="p-4 text-center text-synapse-slate/60 font-body text-sm">Aucun résultat pour « {query} »</p>
          )}

          {!loading && hasResults && (
            <div className="max-h-80 overflow-y-auto divide-y divide-border/40">
              {services.slice(0, 3).map((s) => (
                <button key={s.id} onClick={() => goTo(`/services/${s.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-synapse-linen transition-colors text-left group">
                  <Stethoscope className="w-4 h-4 text-[#00D1FF] shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-synapse-deep font-body truncate">{s.name || s.title}</p>
                    <p className="text-xs text-synapse-slate/60 font-body">{s.category || s.department}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/30 group-hover:text-[#00D1FF] transition-colors shrink-0" />
                </button>
              ))}
              {therapists.slice(0, 3).map((d) => (
                <button key={d.id} onClick={() => goTo(`/medecins/${d.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-synapse-linen transition-colors text-left group">
                  {d.photo_url ? (
                    <img src={d.photo_url} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
                  ) : (
                    <User className="w-4 h-4 text-[#00D1FF] shrink-0" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-synapse-deep font-body truncate">{d.title ? `${d.title} ` : ""}{d.full_name || d.name}</p>
                    <p className="text-xs text-synapse-slate/60 font-body">{d.specialty || d.specialty_category}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/30 group-hover:text-[#00D1FF] transition-colors shrink-0" />
                </button>
              ))}
              {articles.slice(0, 2).map((a) => (
                <button key={a.id} onClick={() => goTo(`/actualites/${a.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-synapse-linen transition-colors text-left group">
                  <FileText className="w-4 h-4 text-[#00D1FF] shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-synapse-deep font-body truncate">{a.title}</p>
                    <p className="text-xs text-synapse-slate/60 font-body">{a.category}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/30 group-hover:text-[#00D1FF] transition-colors shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Footer CTA */}
          {query.length >= 2 && (
            <button onClick={handleSubmit} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-synapse-linen hover:bg-synapse-deep hover:text-white transition-colors text-synapse-deep text-sm font-medium font-body border-t border-border/40 group">
              <Search className="w-4 h-4" />
              Voir tous les résultats pour « {query} »
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}