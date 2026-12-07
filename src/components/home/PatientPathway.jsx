import React from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Stethoscope, Activity, HeartHandshake, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

const ICONS = [ClipboardList, Stethoscope, Activity, HeartHandshake];

export default function PatientPathway() {
  const { t } = useI18n();
  const steps = t("home.pathway.steps").map((s, i) => ({ ...s, icon: ICONS[i], step: String(i + 1).padStart(2, "0") }));

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("home.pathway.eyebrow")}</span>
          <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">{t("home.pathway.title")}</h2>
          <p className="text-synapse-slate text-lg mt-4 font-body">{t("home.pathway.desc")}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="relative">
              <div className="text-center">
                <div className="w-20 h-20 rounded-3xl bg-synapse-deep mx-auto flex items-center justify-center mb-6 shadow-lg shadow-synapse-deep/20">
                  <step.icon className="w-9 h-9 text-synapse-spark" />
                </div>
                <span className="text-synapse-spark text-xs font-bold uppercase tracking-widest font-body">{t("home.pathway.stepLabel")} {step.step}</span>
                <h3 className="font-heading text-xl font-semibold text-synapse-deep mt-2">{step.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{step.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-10 left-[calc(50%+50px)] w-[calc(100%-60px)] items-center justify-center">
                  <div className="h-px w-full bg-border" />
                  <ArrowRight className="w-4 h-4 text-border shrink-0 -ml-2" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/parcours-patient" className="inline-flex items-center gap-2 text-synapse-deep font-semibold hover:text-synapse-spark transition-colors font-body text-sm">
            {t("home.pathway.cta")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}