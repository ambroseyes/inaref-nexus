import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Brain, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

// Pathologies neurologiques mises en avant (cahier des modifications §2.2). Les textes viennent de
// la rubrique « connaissances » (knowledge.topics) : une seule source, déjà validée par le centre.
const FEATURED_TOPIC_IDS = ["avc", "guillain-barre", "parkinson", "alzheimer", "sla", "paralysie-cerebrale", "duchenne"];

export default function ServicesPreview() {
  const { t } = useI18n();
  const [expandedId, setExpandedId] = useState(null);
  const topics = t("knowledge.topics");
  const featured = FEATURED_TOPIC_IDS.map((id) => topics.find((topic) => topic.id === id)).filter(Boolean);

  return (
    <section className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("home.services.eyebrow")}</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">{t("home.services.title")}</h2>
            <p className="text-synapse-slate text-lg mt-4 max-w-xl font-body">{t("home.services.desc")}</p>
          </div>
          <Link to="/centre-de-formation#connaissances" className="inline-flex items-center gap-2 text-synapse-deep font-semibold hover:text-synapse-spark transition-colors font-body shrink-0">
            {t("home.services.seeAll")} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
          {featured.map((topic, i) => {
            const isOpen = expandedId === topic.id;
            return (
              <motion.div key={topic.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                <div className={`rounded-2xl bg-white border border-border/40 shadow-xs hover:shadow-lg transition-all ${isOpen ? "ring-2 ring-[#00D1FF]/30" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : topic.id)}
                    aria-expanded={isOpen}
                    aria-controls={`specialty-${topic.id}`}
                    className="w-full text-left p-7 flex items-start gap-4"
                  >
                    <span className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0" aria-hidden="true"><Brain className="w-6 h-6" /></span>
                    <span className="min-w-0">
                      <span className="block font-heading text-lg font-semibold text-synapse-deep">{topic.title}</span>
                      <span className="block text-synapse-slate text-sm mt-2 leading-relaxed font-body">{topic.short}</span>
                      <span className="inline-flex items-center gap-1 text-synapse-spark text-sm font-medium mt-4 font-body">
                        {isOpen ? t("home.services.collapse") : t("home.services.learnMore")}
                        <ArrowRight className={`w-4 h-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                      </span>
                    </span>
                  </button>
                  {isOpen && (
                    <div id={`specialty-${topic.id}`} className="px-7 pb-7">
                      <p className="text-synapse-slate text-sm leading-relaxed font-body border-t border-border/50 pt-4">{topic.content}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
