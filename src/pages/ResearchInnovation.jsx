import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Microscope } from "lucide-react";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ResearchTabs from "@/components/research/ResearchTabs";
import { useI18n } from "@/i18n/I18nContext";

export default function ResearchInnovation() {
  const { t } = useI18n();
  useSEO({ title: t("researchInnovation.seo.title"), description: t("researchInnovation.seo.description"), canonical: "/recherche-et-innovation" });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: t("ui.home"), url: "/" }, { name: t("researchInnovation.title"), url: "/recherche-et-innovation" }]} />
      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("researchInnovation.title")}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-synapse-spark/15 flex items-center justify-center shrink-0"><Microscope className="w-7 h-7 text-synapse-spark" aria-hidden="true" /></div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("researchInnovation.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-5 font-body max-w-2xl">{t("researchInnovation.desc")}</p>
        </div>
      </PageBanner>
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6"><ResearchTabs /></div>
      </section>
    </>
  );
}
