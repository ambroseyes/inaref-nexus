import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Microscope, FlaskConical, BookOpen, Beaker, Award, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nContext";

const AXE_ICONS = [Beaker, Microscope, FlaskConical, BookOpen];

export default function Research() {
  const { t } = useI18n();
  useSEO({ title: t("research.seo.title"), description: t("research.seo.description"), canonical: "/research" });
  const axes = t("research.axes").map((a, i) => ({ ...a, icon: AXE_ICONS[i] }));
  const trials = t("research.trials");
  const publications = t("research.publications");
  const statusClass = { "En cours": "bg-emerald-100 text-emerald-700", "Recrutement": "bg-amber-100 text-amber-700", "Analyse": "bg-blue-100 text-blue-700", "Ongoing": "bg-emerald-100 text-emerald-700", "Recruiting": "bg-amber-100 text-amber-700" };

  return (
    <>
      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("research.breadcrumb")}</span></div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("research.title")}</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("research.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("research.axesEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("research.axesTitle")}</h2></div>
          <div className="grid md:grid-cols-2 gap-6">
            {axes.map((a, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 2) * 0.1 }} className="bg-white rounded-2xl border border-border/50 shadow-xs p-7 flex gap-5">
                <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center shrink-0"><a.icon className="w-6 h-6 text-synapse-spark" /></div>
                <div><h3 className="font-heading text-lg font-semibold text-synapse-deep">{a.title}</h3><p className="text-synapse-slate text-sm mt-2 font-body leading-relaxed">{a.desc}</p></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("research.trialsEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("research.trialsTitle")}</h2></div>
          <div className="space-y-4">
            {trials.map((trial, i) => (
              <div key={i} className="bg-white rounded-2xl border border-border/50 shadow-xs p-6">
                <div className="flex items-center gap-2 mb-2"><span className="text-xs bg-synapse-spark/10 text-synapse-spark px-2 py-0.5 rounded-full font-body">{trial.phase}</span><span className={`text-xs px-2 py-0.5 rounded-full font-body ${statusClass[trial.status] || "bg-gray-100 text-gray-600"}`}>{trial.status}</span></div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{trial.title}</h3>
                <p className="text-synapse-slate text-sm mt-1 font-body">{trial.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("research.pubEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("research.pubTitle")}</h2></div>
          <div className="space-y-4 max-w-4xl mx-auto">
            {publications.map((p, i) => (
              <div key={i} className="bg-white rounded-2xl border border-border/50 shadow-xs p-6 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-synapse-linen flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5 text-synapse-deep" /></div>
                <div className="flex-1"><p className="font-heading font-semibold text-synapse-deep leading-snug">{p.title}</p><p className="text-synapse-slate text-sm font-body mt-1">{p.authors} · <span className="italic">{p.journal}</span> · {p.year}</p></div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12"><Link to="/contact"><Button className="bg-synapse-deep text-white rounded-full font-body"><Award className="w-4 h-4 mr-1.5" /> {t("research.collaborateBtn")} <ArrowRight className="w-4 h-4" /></Button></Link></div>
        </div>
      </section>
    </>
  );
}