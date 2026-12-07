import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Handshake, Building2, Stethoscope, Network, Info } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import PageCTA from "@/components/pages/PageCTA";
import { useI18n } from "@/i18n/I18nContext";

const CATEGORY_ICONS = [Building2, Stethoscope, Network];

export default function Partners() {
  const { t } = useI18n();
  useSEO({ title: t("partners.seo.title"), description: t("partners.seo.description"), canonical: "/partenaires" });
  const categories = t("partners.categories").map((c, i) => ({ ...c, icon: CATEGORY_ICONS[i] || Handshake }));

  return (
    <>
      <PageBanner variant="knowledge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{t("partners.breadcrumb")}</span>
          </div>
          <div className="flex items-center gap-3">
            <Handshake className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("partners.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("partners.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("partners.eyebrow")}</span>
            <p className="text-synapse-slate text-lg mt-4 font-body leading-relaxed">{t("partners.intro")}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {categories.map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-7 text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep mx-auto flex items-center justify-center mb-5">
                  <c.icon className="w-7 h-7 text-[#00D1FF]" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{c.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="font-heading text-3xl font-bold text-synapse-deep">{t("partners.listTitle")}</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border/50 shadow-sm p-8 text-center">
            <Info className="w-10 h-10 text-synapse-slate/30 mx-auto mb-4" />
            <p className="text-synapse-slate font-body leading-relaxed">{t("partners.listPlaceholder")}</p>
          </div>
        </div>
      </section>

      <PageCTA
        title={t("partners.becomeTitle")}
        desc={t("partners.becomeDesc")}
        primaryLabel={t("partners.becomeBtn")}
        primaryTo="/contact"
        secondaryLabel={t("ui.callNow")}
      />
    </>
  );
}