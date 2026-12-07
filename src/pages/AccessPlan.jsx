import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, MapPin, Navigation, Phone, Calendar, Car, Bus, Info } from "lucide-react";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import ContactMap from "@/components/about/ContactMap";
import { useI18n } from "@/i18n/I18nContext";

export default function AccessPlan() {
  const { t } = useI18n();
  useSEO({ title: t("accessPlan.seo.title"), description: t("accessPlan.seo.description"), canonical: "/acces" });

  const mapsQuery = encodeURIComponent("INAREF, Odza, Yaoundé, Cameroun");
  const itineraryHref = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;

  return (
    <>
      <PageBanner variant="contact">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("accessPlan.breadcrumb")}</span></div>
          <div className="flex items-center gap-3"><MapPin className="w-7 h-7 text-synapse-spark" /><h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("accessPlan.title")}</h1></div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("accessPlan.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-12 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-white rounded-2xl border border-border/50 shadow-xs p-6 flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold text-synapse-deep">{t("accessPlan.itineraryTitle")}</h2>
              <p className="text-synapse-slate text-sm mt-1 font-body">{t("accessPlan.itineraryDesc")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={itineraryHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-synapse-spark text-synapse-deep rounded-full font-semibold hover:bg-synapse-spark/90 transition-colors font-body text-sm"><Navigation className="w-4 h-4" /> {t("accessPlan.itineraryBtn")}</a>
              <a href="tel:+237657751413" className="inline-flex items-center gap-2 px-6 py-3 border border-border bg-white text-synapse-deep rounded-full font-semibold hover:bg-synapse-linen transition-colors font-body text-sm"><Phone className="w-4 h-4" /> {t("accessPlan.callBtn")}</a>
              <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-6 py-3 bg-synapse-deep text-white rounded-full font-semibold hover:bg-synapse-deep/90 transition-colors font-body text-sm"><Calendar className="w-4 h-4" /> {t("accessPlan.bookBtn")}</Link>
            </div>
          </div>
        </div>
      </section>

      <ContactMap />

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-border/50 shadow-xs p-7">
              <div className="flex items-center gap-3 mb-3"><div className="w-10 h-10 rounded-xl bg-synapse-deep flex items-center justify-center"><Bus className="w-5 h-5 text-synapse-spark" /></div><h3 className="font-heading font-semibold text-synapse-deep">{t("accessPlan.transportTitle")}</h3></div>
              <p className="text-synapse-slate text-sm font-body leading-relaxed">{t("accessPlan.transportDesc")}</p>
              <p className="mt-3 text-sm text-synapse-slate/60 italic font-body">{t("accessPlan.transportPlaceholder")}</p>
            </div>
            <div className="bg-white rounded-2xl border border-border/50 shadow-xs p-7">
              <div className="flex items-center gap-3 mb-3"><div className="w-10 h-10 rounded-xl bg-synapse-deep flex items-center justify-center"><Car className="w-5 h-5 text-synapse-spark" /></div><h3 className="font-heading font-semibold text-synapse-deep">{t("accessPlan.parkingTitle")}</h3></div>
              <p className="text-synapse-slate text-sm font-body leading-relaxed">{t("accessPlan.parkingDesc")}</p>
              <p className="mt-3 text-sm text-synapse-slate/60 italic font-body">{t("accessPlan.transportPlaceholder")}</p>
            </div>
          </div>
          <div className="mt-6 flex items-start gap-3 max-w-3xl mx-auto">
            <Info className="w-5 h-5 text-synapse-spark shrink-0 mt-0.5" />
            <p className="text-synapse-slate text-sm font-body">{t("accessPlan.landmarkNote")}</p>
          </div>
        </div>
      </section>
    </>
  );
}