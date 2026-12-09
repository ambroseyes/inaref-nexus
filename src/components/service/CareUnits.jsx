import React, { useState } from "react";
import { ArrowRight, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

/** « Nos unités de soins » : chaque unité s'ouvre pour détailler ce qu'elle comprend (cahier §3). */
export default function CareUnits() {
  const { t } = useI18n();
  const [expandedId, setExpandedId] = useState(null);
  const units = t("home.careUnits.units");

  return (
    <section id="unites-de-soins" className="py-16 lg:py-20 bg-synapse-linen scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6">
        <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("home.careUnits.eyebrow")}</span>
        <h2 className="font-heading text-2xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("home.careUnits.title")}</h2>
        <p className="text-synapse-slate text-base mt-4 max-w-2xl font-body">{t("home.careUnits.desc")}</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10 items-start">
          {units.map((unit, i) => {
            const isOpen = expandedId === unit.id;
            return (
              <motion.div key={unit.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.07 }}>
                <div className={`bg-white rounded-2xl border border-border/50 shadow-xs ${isOpen ? "ring-2 ring-[#00D1FF]/30" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : unit.id)}
                    aria-expanded={isOpen}
                    aria-controls={`unit-${unit.id}`}
                    className="w-full text-left p-6 flex items-start gap-4"
                  >
                    <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0" aria-hidden="true"><Building2 className="w-5 h-5" /></span>
                    <span className="min-w-0">
                      <span className="block font-heading font-semibold text-synapse-deep">{unit.title}</span>
                      <span className="inline-flex items-center gap-1 text-synapse-spark text-xs font-medium mt-3 font-body">
                        {isOpen ? t("home.careUnits.collapse") : t("home.careUnits.expand")}
                        <ArrowRight className={`w-3 h-3 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                      </span>
                    </span>
                  </button>
                  {isOpen && <p id={`unit-${unit.id}`} className="px-6 pb-6 text-synapse-slate text-sm leading-relaxed font-body">{unit.desc}</p>}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
