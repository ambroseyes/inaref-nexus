import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, Calendar as CalIcon, ArrowRight, FileText, Tag, User as UserIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import moment from "moment";
import PageBanner from "@/components/layout/PageBanner";

const categories = ["Actualités", "Événements", "Recherche", "Éducation", "Santé"];

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    base44.entities.Article.list("-created_date", 50).then((d) => { setArticles(d); setLoading(false); });
  }, []);

  const filtered = articles.filter((a) => {
    if (!a.is_published) return false;
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || (a.excerpt || "").toLowerCase().includes(search.toLowerCase());
    const matchCat = !activeCategory || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <>
      <PageBanner variant="articles">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Blog & Actualités</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Actualités & Articles</h1>
          <p className="text-white/70 text-lg mt-6 font-body">Suivez les dernières nouvelles, événements et publications scientifiques d'INAREF.</p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input placeholder="Rechercher un article..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12" />
          </div>
        </div>
      </PageBanner>

      <section className="border-b bg-white sticky top-16 lg:top-20 z-30">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
          <button onClick={() => setActiveCategory(null)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${!activeCategory ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>Tous</button>
          {categories.map((c) => (
            <button key={c} onClick={() => setActiveCategory(c === activeCategory ? null : c)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeCategory === c ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>{c}</button>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid md:grid-cols-3 gap-8">{[1,2,3].map((i) => <div key={i} className="bg-white rounded-2xl h-96 animate-pulse" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <FileText className="w-16 h-16 text-synapse-slate/30 mx-auto mb-4" />
              <p className="text-synapse-slate text-lg font-body">Aucun article trouvé.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((article, i) => (
                <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <Link to={`/actualites/${article.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all h-full">
                    <div className="aspect-video overflow-hidden bg-synapse-linen">
                      {article.image_url ? (
                        <img src={article.image_url} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><FileText className="w-12 h-12 text-synapse-slate/20" /></div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col h-full">
                      <div className="flex items-center gap-2 flex-wrap mb-3">
                        <span className="text-xs bg-[#00D1FF]/10 text-[#00D1FF] px-3 py-1 rounded-full font-semibold font-body flex items-center gap-1">
                          <Tag className="w-3 h-3" />{article.category}
                        </span>
                        <span className="text-xs text-synapse-slate flex items-center gap-1 font-body">
                          <CalIcon className="w-3 h-3" /> {moment(article.publish_date || article.created_date).format("DD MMM YYYY")}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-semibold text-synapse-deep group-hover:text-[#00D1FF] transition-colors line-clamp-2">{article.title}</h3>
                      <p className="text-synapse-slate text-sm mt-2 line-clamp-3 font-body flex-1">{article.excerpt}</p>
                      {article.author && (
                        <p className="text-xs text-synapse-slate/70 mt-3 font-body flex items-center gap-1">
                          <UserIcon className="w-3 h-3" /> {article.author}
                        </p>
                      )}
                      {article.tags && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {article.tags.split(",").slice(0, 3).map((tag) => (
                            <span key={tag} className="text-xs bg-synapse-linen text-synapse-slate px-2 py-0.5 rounded-full font-body">{tag.trim()}</span>
                          ))}
                        </div>
                      )}
                      <span className="inline-flex items-center gap-1 text-[#00D1FF] text-sm font-medium mt-4 group-hover:gap-2 transition-all font-body">
                        Lire l'article <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}