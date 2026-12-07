import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import PageCTA from "@/components/pages/PageCTA";
import { useI18n } from "@/i18n/I18nContext";

export default function PatientRights() {
  const { t } = useI18n();
  useSEO({ title: t("patientRights.seo.title"), description: t("patientRights.seo.description"), canonical: "/patient-rights" });
  const rights = t("patientRights.rights");
  const duties = t("patientRights.duties");

  return (
    <>
      <PageBanner variant="faq">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{t("patientRights.breadcrumb")}</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("patientRights.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("patientRights.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-10">
            <ShieldCheck className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">{t("patientRights.rightsTitle")}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rights.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.06 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-5"
              >
                <div className="w-10 h-10 rounded-xl bg-synapse-deep flex items-center justify-center mb-3">
                  <ShieldCheck className="w-5 h-5 text-[#00D1FF]" />
                </div>
                <h3 className="font-heading font-semibold text-synapse-deep text-sm">{r.title}</h3>
                <p className="text-synapse-slate text-sm mt-1.5 leading-relaxed font-body">{r.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-10">
            <CheckCircle2 className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">{t("patientRights.dutiesTitle")}</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {duties.map((d, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 2) * 0.08 }}
                className="flex items-start gap-3 bg-white rounded-2xl border border-border/50 shadow-sm p-5"
              >
                <CheckCircle2 className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-heading font-semibold text-synapse-deep text-sm">{d.title}</h3>
                  <p className="text-synapse-slate text-sm mt-1 leading-relaxed font-body">{d.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <PageCTA
        title={t("patientRights.contactTitle")}
        desc={t("patientRights.contactDesc")}
        primaryLabel={t("patientRights.contactBtn")}
        primaryTo="/contact"
        secondaryLabel={t("ui.callNow")}
      />
    </>
  );
}