import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const ABOUT_IMG = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124824.jpg";

const features = [
  "Prise en charge des pathologies neurologiques adultes et pédiatriques",
  "Rééducation fonctionnelle pluridisciplinaire",
  "Maladies du vieillissement et pathologies ostéoarticulaires",
  "Réadaptation et réinsertion socio-professionnelle",
  "Technologies avancées et protocoles validés mondialement",
];

export default function AboutPreview() {
  return (
    <section className="py-20 lg:py-28 bg-synapse-linen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <img src={ABOUT_IMG} alt="Centre INAREF — Institut de Neurosciences" className="w-full aspect-[4/3] object-cover" />
            </div>
            {/* Satisfaction badge */}
            <div className="absolute -bottom-5 -right-5 bg-white rounded-2xl p-5 shadow-xl">
              <div className="text-center">
                <span className="font-heading text-3xl font-bold text-synapse-deep">99%</span>
                <p className="text-synapse-slate text-xs font-body mt-0.5">Taux de<br />satisfaction</p>
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre institution</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3 leading-tight">
              Centre de Référence en Neuro Réhabilitation — Afrique Centrale
            </h2>
            <p className="text-synapse-slate text-lg mt-6 leading-relaxed font-body">
              L'INAREF est un institut <strong className="text-synapse-deep">multidisciplinaire spécialisé dans le handicap neurologique</strong>, centre de référence en neuro réhabilitation en Afrique Centrale. Il propose une approche originale en regroupant sur un même site un centre de prise en charge spécialisé dans la prévention et la prise en charge du handicap neurologique et un institut de formation aux sciences de la rééducation fonctionnelle, aux neurosciences rééducatives et aux sciences du vieillissement.
            </p>
            <p className="text-synapse-slate mt-4 leading-relaxed font-body">
              Notre expertise est particulièrement orientée vers la prise en charge des maladies neurologiques et de leurs conséquences handicapantes telles que les <strong className="text-synapse-deep">AVC, la maladie d'Alzheimer, la maladie de Parkinson, la sclérose latérale amyotrophique, le syndrome de Guillain-Barré</strong>, les traumatismes crâniens ou vertébro-médullaires.
            </p>
            <ul className="mt-7 space-y-3">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                  <span className="text-synapse-slate font-body text-sm">{f}</span>
                </li>
              ))}
            </ul>
            <Link to="/a-propos" className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-synapse-deep text-white rounded-full font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
              Découvrir l'INAREF <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}