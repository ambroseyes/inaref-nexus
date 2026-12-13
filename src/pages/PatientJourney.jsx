import React from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Stethoscope, Activity, HeartHandshake, Users, CheckCircle, ArrowRight, ChevronRight, Phone } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";
import useSEO from "@/hooks/useSEO";

const ICONS = [Phone, ClipboardList, Stethoscope, Activity, HeartHandshake, Users];
const COLORS = ["bg-blue-50 text-blue-600", "bg-indigo-50 text-indigo-600", "bg-cyan-50 text-cyan-600", "bg-teal-50 text-teal-600", "bg-emerald-50 text-emerald-600", "bg-violet-50 text-violet-600"];

export default function PatientJourney() {
  const { t } = useI18n();
  useSEO({ title: t("patientJourney.seo.title"), description: t("patientJourney.seo.description"), canonical: "/parcours-patient" });
  const steps = t("patientJourney.steps").map((s, i) => ({ ...s, icon: ICONS[i], color: COLORS[i], step: String(i + 1).padStart(2, "0") }));
  const whatToBring = t("patientJourney.whatToBring");

  return (
    <>
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">{t("patientJourney.breadcrumb")}</span>
        </div>
      </div>

      <PageBanner variant="journey">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("patientJourney.eyebrow")}</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">{t("patientJourney.title")}</h1>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body leading-relaxed">{t("patientJourney.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24 overflow-x-clip">
        <div className="max-w-5xl mx-auto px-6">
          <div className="space-y-8">
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
                <div className={`flex gap-6 lg:gap-10 ${i % 2 !== 0 ? "flex-row-reverse" : ""}`}>
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center shadow-xs`}><step.icon className="w-8 h-8" /></div>
                    {i < steps.length - 1 && <div className="w-0.5 h-12 bg-border" />}
                  </div>
                  <div className="flex-1 pb-8">
                    <span className="text-synapse-spark text-xs font-bold uppercase tracking-widest font-body">{t("patientJourney.stepLabel")} {step.step}</span>
                    <h2 className="font-heading text-2xl font-bold text-synapse-deep mt-1">{step.title}</h2>
                    <p className="text-synapse-slate mt-3 leading-relaxed font-body">{step.desc}</p>
                    <div className="mt-4 flex items-start gap-2 p-4 bg-synapse-linen rounded-xl"><CheckCircle className="w-4 h-4 text-synapse-spark mt-0.5 shrink-0" /><p className="text-sm text-synapse-slate font-body">{step.detail}</p></div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-synapse-linen overflow-x-clip">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep mb-6">{t("patientJourney.whatToBringTitle")}</h2>
              <ul className="space-y-3">
                {whatToBring.map((item, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-synapse-spark shrink-0 mt-0.5" /><span className="text-synapse-slate font-body">{item}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep mb-6">{t("patientJourney.readyTitle")}</h2>
              <div className="bg-white rounded-2xl p-6 shadow-xs">
                <h3 className="font-heading font-semibold text-synapse-deep text-lg">{t("patientJourney.bookTitle")}</h3>
                <p className="text-synapse-slate text-sm font-body mt-2">{t("patientJourney.bookDesc")}</p>
                <Link to="/rendez-vous" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-synapse-deep text-white rounded-full text-sm font-body font-medium">{t("patientJourney.bookCta")} <ArrowRight className="w-4 h-4" /></Link>
              </div>
              <div className="bg-synapse-deep rounded-2xl p-6 text-white">
                <h3 className="font-heading font-semibold text-lg">{t("patientJourney.emergencyTitle")}</h3>
                <p className="text-white/70 text-sm font-body mt-2">{t("patientJourney.emergencyDesc")}</p>
                <div className="mt-4 space-y-2">
                  <a href="tel:+237657751413" className="flex items-center gap-2 text-synapse-spark text-sm font-body"><Phone className="w-4 h-4" /> (+237) 657 751 413</a>
                  <a href="tel:+237651681474" className="flex items-center gap-2 text-synapse-spark text-sm font-body"><Phone className="w-4 h-4" /> (+237) 651 681 474</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}