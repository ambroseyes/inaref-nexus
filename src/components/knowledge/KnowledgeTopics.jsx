import React, { useState } from "react";
import { Search, BookOpen, Brain, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

const categoryKeys = ["Tous", "Neurologie", "Pédiatrie", "Thérapie", "Technique"];

export default function KnowledgeTopics() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [expanded, setExpanded] = useState(null);

  const categoryLabels = t("knowledge.categories");
  const medicalTopics = t("knowledge.topics");

  const filtered = medicalTopics.filter((topic) => {
    const matchSearch = !search || topic.title.toLowerCase().includes(search.toLowerCase()) || topic.short.toLowerCase().includes(search.toLowerCase()) || topic.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
    const matchCat = activeCategory === "Tous" || topic.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <section id="connaissances" className="py-16 lg:py-20 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-3 mb-8"><BookOpen className="w-6 h-6 text-synapse-spark" /><h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">{t("knowledge.title")}</h2><span className="text-synapse-slate text-sm font-body">({filtered.length})</span></div>

        <div className="flex flex-col lg:flex-row gap-3 mb-8">
          <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input placeholder={t("knowledge.searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" /></div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categoryKeys.map((c) => (<button key={c} onClick={() => setActiveCategory(c)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeCategory === c ? "bg-synapse-deep text-white" : "text-synapse-slate bg-synapse-linen hover:bg-synapse-deep/10"}`}>{categoryLabels[c]}</button>))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16"><Brain className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" /><p className="text-synapse-slate font-body">{t("knowledge.empty")}</p></div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((topic, i) => (
              <motion.div key={topic.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}>
                <div className={`bg-white rounded-2xl border border-border/50 shadow-xs hover:shadow-md transition-all h-full overflow-hidden ${expanded === topic.id ? "ring-2 ring-[#00D1FF]/30" : ""}`}>
                  <div className="p-6">
                    <span className="text-xs bg-synapse-spark/10 text-synapse-spark px-3 py-1 rounded-full font-body font-medium inline-block mb-3">{categoryLabels[topic.category] || topic.category}</span>
                    <h3 className="font-heading text-lg font-semibold text-synapse-deep">{topic.title}</h3>
                    <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{topic.short}</p>
                    {expanded === topic.id && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 pt-4 border-t border-border/50">
                        <p className="text-synapse-slate text-sm leading-relaxed font-body">{topic.content}</p>
                        <div className="flex flex-wrap gap-1.5 mt-4">{topic.tags.map((tag) => (<span key={tag} className="text-xs bg-synapse-linen text-synapse-slate px-2 py-0.5 rounded-full font-body">{tag}</span>))}</div>
                      </motion.div>
                    )}
                    <button onClick={() => setExpanded(expanded === topic.id ? null : topic.id)} className="flex items-center gap-1 text-synapse-spark text-xs font-medium mt-4 hover:gap-2 transition-all font-body">
                      {expanded === topic.id ? t("knowledge.collapse") : t("knowledge.expand")}
                      <ArrowRight className={`w-3 h-3 transition-transform ${expanded === topic.id ? "rotate-90" : ""}`} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}