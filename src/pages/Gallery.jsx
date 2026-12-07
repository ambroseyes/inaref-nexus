import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Images } from "lucide-react";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import PhotoGallery from "@/components/medicalcenter/PhotoGallery";
import { useI18n } from "@/i18n/I18nContext";

export default function Gallery() {
  const { t } = useI18n();
  useSEO({ title: t("gallery.seo.title"), description: t("gallery.seo.description"), canonical: "/gallery" });
  return (
    <>
      <PageBanner variant="services">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("gallery.breadcrumb")}</span></div>
          <div className="flex items-center gap-3"><Images className="w-7 h-7 text-synapse-spark" /><h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("gallery.title")}</h1></div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("gallery.desc")}</p>
        </div>
      </PageBanner>
      <PhotoGallery />
    </>
  );
}