import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Briefcase, MapPin, Clock, Mail, ArrowRight, Heart, GraduationCap, Users } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nContext";

const BENEFIT_ICONS = [Heart, GraduationCap, Users];

export default function Careers() {
  const { t } = useI18n();
  useSEO({ title: t("careers.seo.title"), description: t("careers.seo.description"), canonical: "/careers" });
  const benefits = t("careers.benefits").map((b, i) => ({ ...b, icon: BENEFIT_ICONS[i] }));
  const jobs = t("careers.jobs");

  return (
    <>
      <PageBanner variant="doctors">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("careers.breadcrumb")}</span></div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("careers.title")}</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("careers.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("careers.whyEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("careers.whyTitle")}</h2></div>
          <div className="grid md:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-white rounded-2xl border border-border/50 shadow-xs p-7 text-center">
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep mx-auto flex items-center justify-center mb-5"><b.icon className="w-7 h-7 text-synapse-spark" /></div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{b.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 font-body">{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("careers.openEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("careers.openTitle")}</h2></div>
          <div className="space-y-4">
            {jobs.map((j, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }} className="bg-white rounded-2xl border border-border/50 shadow-xs p-6 flex flex-col md:flex-row md:items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-synapse-spark/10 flex items-center justify-center shrink-0"><Briefcase className="w-6 h-6 text-synapse-spark" /></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap"><h3 className="font-heading text-lg font-semibold text-synapse-deep">{j.title}</h3><span className="text-xs bg-synapse-deep text-white px-2 py-0.5 rounded-full font-body">{j.type}</span></div>
                  <p className="text-synapse-slate text-sm font-body mt-1">{j.desc}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-synapse-slate font-body">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-synapse-spark" /> {j.location}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-synapse-spark" /> {j.dept}</span>
                  </div>
                </div>
                <a href={`mailto:admissions@inaref.com?subject=${encodeURIComponent(j.title)}`}><Button className="bg-synapse-deep text-white rounded-full font-body shrink-0">{t("careers.applyBtn")} <ArrowRight className="w-4 h-4" /></Button></a>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12 bg-white rounded-3xl border border-border/50 p-10">
            <Mail className="w-10 h-10 text-synapse-spark mx-auto mb-4" />
            <h3 className="font-heading text-2xl font-bold text-synapse-deep">{t("careers.spontTitle")}</h3>
            <p className="text-synapse-slate font-body mt-2">{t("careers.spontDesc")}</p>
            <a href="mailto:admissions@inaref.com?subject=Spontaneous application"><Button className="mt-6 bg-synapse-deep text-white rounded-full font-body">{t("careers.spontBtn")}</Button></a>
          </div>
        </div>
      </section>
    </>
  );
}