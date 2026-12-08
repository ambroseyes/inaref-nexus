import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap, BookOpen, ChevronRight, ArrowRight } from "lucide-react";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import FormationTabs from "@/components/training/FormationTabs";
import KnowledgeTopics from "@/components/knowledge/KnowledgeTopics";
import { useI18n } from "@/i18n/I18nContext";

export default function TrainingCenter() {
  const { t } = useI18n();
  useSEO({ title: t("training.seo.title"), description: t("training.seo.description"), canonical: "/centre-de-formation" });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: t("ui.home"), url: "/" }, { name: t("training.breadcrumb"), url: "/centre-de-formation" }]} />
      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("training.breadcrumb")}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-synapse-spark/15 flex items-center justify-center shrink-0"><GraduationCap className="w-7 h-7 text-synapse-spark" /></div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("training.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-5 font-body max-w-2xl">{t("training.desc")}</p>
          <div className="flex flex-wrap gap-3 mt-7">
            <a href="#formations" className="inline-flex items-center gap-2 px-5 py-2.5 bg-synapse-spark text-synapse-deep rounded-full text-sm font-body font-semibold hover:bg-synapse-spark/90 transition-colors"><GraduationCap className="w-4 h-4" /> {t("training.formationsBtn")}</a>
            <a href="#connaissances" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 text-white rounded-full text-sm font-body font-medium hover:bg-white/20 transition-colors"><BookOpen className="w-4 h-4" /> {t("training.knowledgeBtn")}</a>
          </div>
        </div>
      </PageBanner>

      <section id="formations" className="py-16 lg:py-20 bg-synapse-linen scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-8"><GraduationCap className="w-6 h-6 text-synapse-spark" /><h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">{t("training.formationsTitle")}</h2></div>
          <FormationTabs />
        </div>
      </section>

      <KnowledgeTopics />

      <section className="py-16 bg-synapse-deep text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-3xl font-bold">{t("training.ctaTitle")}</h2>
          <p className="text-white/70 mt-4 font-body">{t("training.ctaDesc")}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-synapse-spark text-synapse-deep rounded-full font-body font-semibold hover:bg-synapse-spark/90 transition-colors">{t("training.contactBtn")} <ArrowRight className="w-4 h-4" /></Link>
            <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-6 py-3 border border-white/30 text-white rounded-full font-body font-semibold hover:bg-white/10 transition-colors">{t("training.bookBtn")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}