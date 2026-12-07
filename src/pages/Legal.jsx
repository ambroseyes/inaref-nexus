import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Scale, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import PageCTA from "@/components/pages/PageCTA";
import { useI18n } from "@/i18n/I18nContext";

export default function Legal() {
  const { t } = useI18n();
  useSEO({ title: t("legal.seo.title"), description: t("legal.seo.description"), canonical: "/mentions-legales" });
  const sections = t("legal.sections");

  return (
    <>
      <PageBanner variant="default">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{t("legal.breadcrumb")}</span>
          </div>
          <div className="flex items-center gap-3">
            <Scale className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("legal.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("legal.desc")}</p>
          <p className="text-white/40 text-sm mt-3 font-body">{t("legal.updated")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-10">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 font-body leading-relaxed">{t("legal.note")}</p>
          </div>
          <div className="space-y-5">
            {sections.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.05 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 lg:p-8"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-8 rounded-lg bg-synapse-deep flex items-center justify-center text-[#00D1FF] text-sm font-semibold font-body shrink-0">{i + 1}</span>
                  <h2 className="font-heading text-xl font-semibold text-synapse-deep">{s.title}</h2>
                </div>
                <p className="text-synapse-slate font-body leading-relaxed">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <PageCTA
        title={t("legal.contactTitle")}
        desc={t("legal.contactDesc")}
        primaryLabel={t("legal.contactBtn")}
        primaryTo="/contact"
        secondaryLabel={t("ui.callNow")}
      />
    </>
  );
}