import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Cpu, FlaskConical, Brain, Activity, Zap, Building2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { useI18n } from "@/i18n/I18nContext";

const ITEM_ICONS = [FlaskConical, Cpu, Brain, Activity, Zap];

export default function TechnicalPlatform() {
  const { t } = useI18n();
  useSEO({ title: t("technicalPlatform.seo.title"), description: t("technicalPlatform.seo.description"), canonical: "/plateau-technique" });
  const items = t("technicalPlatform.items").map((it, i) => ({ ...it, icon: ITEM_ICONS[i] || Building2 }));

  return (
    <>
      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("technicalPlatform.breadcrumb")}</span></div>
          <div className="flex items-center gap-3"><Building2 className="w-7 h-7 text-synapse-spark" /><h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("technicalPlatform.title")}</h1></div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("technicalPlatform.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("technicalPlatform.eyebrow")}</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("technicalPlatform.title")}</h2>
          </div>
          <div className="space-y-6">
            {items.map((it, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="bg-white rounded-2xl border border-border/50 shadow-xs p-7 grid md:grid-cols-[auto_1fr] gap-6 items-start">
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep flex items-center justify-center shrink-0"><it.icon className="w-7 h-7 text-synapse-spark" /></div>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-synapse-spark font-body">{t("technicalPlatform.colEquipment")}</span>
                    <h3 className="font-heading text-lg font-semibold text-synapse-deep mt-1">{it.name}</h3>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-synapse-slate/60 font-body">{t("technicalPlatform.colFunction")}</span>
                    <p className="text-synapse-slate text-sm mt-1 leading-relaxed font-body">{it.function}</p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-synapse-slate/60 font-body">{t("technicalPlatform.colBenefit")}</span>
                    <p className="text-synapse-slate text-sm mt-1 leading-relaxed font-body">{it.benefit}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-white rounded-2xl border border-border/50 shadow-xs p-8">
            <h2 className="font-heading text-2xl font-bold text-synapse-deep">{t("technicalPlatform.envTitle")}</h2>
            <p className="text-synapse-slate mt-3 font-body leading-relaxed">{t("technicalPlatform.envDesc")}</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/services" className="inline-flex items-center gap-2 text-synapse-spark font-body font-medium hover:gap-3 transition-all">{t("technicalPlatform.servicesLink")} <ArrowRight className="w-4 h-4" /></Link>
              <Link to="/gallery" className="inline-flex items-center gap-2 text-synapse-spark font-body font-medium hover:gap-3 transition-all">{t("technicalPlatform.galleryLink")} <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}