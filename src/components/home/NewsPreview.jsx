import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar as CalIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import moment from "moment";

export default function NewsPreview() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Article.list("-created_date", 3).then((data) => { setArticles(data); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <section className="py-20 lg:py-28 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Actualités</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">Dernières nouvelles</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[1,2,3].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!articles.length) {
    return (
      <section className="py-20 lg:py-28 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Actualités</span>
          <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">Dernières nouvelles</h2>
          <p className="text-synapse-slate mt-4 font-body">Les articles seront bientôt disponibles.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 lg:py-28 bg-synapse-linen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-16">
          <div>
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Actualités</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">Dernières nouvelles</h2>
          </div>
          <Link to="/actualites" className="inline-flex items-center gap-2 text-synapse-deep font-semibold hover:text-[#00D1FF] transition-colors font-body">
            Toutes les actualités <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {articles.map((article, i) => (
            <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={`/actualites/${article.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-full">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={article.image_url || "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/a121e149b_generated_74f727b2.png"}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs bg-[#00D1FF]/10 text-[#00D1FF] px-3 py-1 rounded-full font-medium font-body">{article.category}</span>
                    <span className="text-xs text-synapse-slate flex items-center gap-1 font-body">
                      <CalIcon className="w-3 h-3" />
                      {moment(article.publish_date || article.created_date).format("DD MMM YYYY")}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-synapse-deep group-hover:text-[#00D1FF] transition-colors line-clamp-2">{article.title}</h3>
                  <p className="text-synapse-slate text-sm mt-2 line-clamp-3 font-body">{article.excerpt}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}