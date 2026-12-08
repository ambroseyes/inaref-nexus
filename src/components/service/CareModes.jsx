import React from "react";
import { Hospital, Home, Stethoscope } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

const MODE_ICONS = { ambulatoire: Stethoscope, domicile: Home, hospitalisation: Hospital };

/** « Modalités de prise en charge » : ambulatoire, domicile, hébergement/hospitalisation (cahier §4). */
export default function CareModes() {
  const { t } = useI18n();
  const modes = t("home.careModes.modes");

  return (
    <section id="modalites-de-prise-en-charge" className="py-16 lg:py-20 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6">
        <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("home.careModes.eyebrow")}</span>
        <h2 className="font-heading text-2xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("home.careModes.title")}</h2>
        <ul className="grid md:grid-cols-3 gap-5 mt-10">
          {modes.map((mode) => {
            const Icon = MODE_ICONS[mode.id] || Stethoscope;
            return (
              <li key={mode.id} className="bg-white rounded-2xl border border-border/50 shadow-xs p-7">
                <span className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-5" aria-hidden="true"><Icon className="w-6 h-6" /></span>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{mode.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{mode.desc}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
