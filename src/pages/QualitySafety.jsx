import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ShieldCheck, ClipboardCheck, AlertTriangle, Sparkles, Lock, GraduationCap, TrendingUp, Phone } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { useI18n } from "@/i18n/I18nContext";

const PILLAR_ICONS = [ShieldCheck, ClipboardCheck, ClipboardCheck, Sparkles, AlertTriangle, Lock, GraduationCap, TrendingUp];

export default function QualitySafety() {
  const { t } = useI18n();
  useSEO({ title: t("qualitySafety.seo.title"), description: t("qualitySafety.seo.description"), canonical: "/qualite-securite" });
  const pillars = t("qualitySafety.pillars").map((p, i) => ({ ...p, icon: PILLAR_ICONS[i] || ShieldCheck }));

  return (
    <>
      <PageBanner variant="default">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("qualitySafety.breadcrumb")}</span></div>
          <div className="flex items-center gap-3"><ShieldCheck className="w-7 h-7 text-synapse-spark" /><h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("qualitySafety.title")}</h1></div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("qualitySafety.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("qualitySafety.eyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("qualitySafety.title")}</h2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.08 }} className="bg-white rounded-2xl border border-border/50 shadow-xs p-6">
                <div className="w-11 h-11 rounded-xl bg-synapse-deep flex items-center justify-center mb-4"><p.icon className="w-5 h-5 text-synapse-spark" /></div>
                <h3 className="font-heading font-semibold text-synapse-deep">{p.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-white rounded-2xl border border-border/50 shadow-xs p-8">
            <h2 className="font-heading text-2xl font-bold text-synapse-deep">{t("qualitySafety.accreditationsTitle")}</h2>
            <p className="text-synapse-slate mt-3 font-body leading-relaxed">{t("qualitySafety.accreditationsDesc")}</p>
            <p className="mt-4 text-sm text-synapse-slate/60 italic font-body">{t("qualitySafety.accreditationsPlaceholder")}</p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-synapse-deep text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-3xl font-bold text-white">{t("qualitySafety.contactTitle") || t("accessibility.contactTitle")}</h2>
          <div className="flex flex-wrap gap-4 justify-center mt-8">
            <Link to="/contact" className="inline-flex items-center gap-2 px-7 py-3.5 bg-synapse-spark text-synapse-deep rounded-full font-semibold hover:bg-synapse-spark/90 transition-colors font-body"><Phone className="w-4 h-4" /> {t("qualitySafety.contactBtn")}</Link>
            <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/25 text-white rounded-full hover:bg-white/10 transition-colors font-body">{t("common.bookAppointment")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}