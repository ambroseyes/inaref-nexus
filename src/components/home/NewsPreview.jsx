import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar as CalIcon } from "lucide-react";
import { motion } from "framer-motion";
import moment from "moment";
import { useI18n } from "@/i18n/I18nContext";
import { getArticles } from "@/lib/api";

const PLACEHOLDER_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23e5e7eb'/%3E%3C/svg%3E";

export default function NewsPreview() {
  const { t } = useI18n();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArticles().then((d) => { setArticles((d || []).slice(0, 3)); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const header = (
    <>
      <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("home.news.eyebrow")}</span>
      <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">{t("home.news.title")}</h2>
    </>
  );

  if (loading) {
    return (
      <section className="py-20 lg:py-28 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">{header}</div>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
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
          {header}
          <p className="text-synapse-slate mt-4 font-body">{t("home.news.empty")}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 lg:py-28 bg-synapse-linen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-16">
          <div>{header}</div>
          <Link to="/actualites" className="inline-flex items-center gap-2 text-synapse-deep font-semibold hover:text-synapse-spark transition-colors font-body">
            {t("home.news.seeAll")} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {articles.map((article, i) => (
            <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={`/actualites/${article.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 h-full">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={article.image_url || PLACEHOLDER_IMAGE}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs bg-synapse-spark/10 text-synapse-spark px-3 py-1 rounded-full font-medium font-body">{article.category}</span>
                    <span className="text-xs text-synapse-slate flex items-center gap-1 font-body">
                      <CalIcon className="w-3 h-3" />
                      {moment(article.publish_date || article.created_date).format("DD MMM YYYY")}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-synapse-deep group-hover:text-synapse-spark transition-colors line-clamp-2">{article.title}</h3>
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