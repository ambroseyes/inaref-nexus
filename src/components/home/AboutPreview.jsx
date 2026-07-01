import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const REHAB_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/7c6c3bd0a_generated_a25b8693.png";

const features = [
  "Prise en charge des AVC et traumatismes crâniens",
  "Expertise en maladies d'Alzheimer et Parkinson",
  "Approche multidisciplinaire intégrée",
  "Technologies avancées de rééducation",
  "Réadaptation et réinsertion socio-professionnelle",
];

export default function AboutPreview() {
  return (
    <section className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <img src={REHAB_IMG} alt="Séance de rééducation fonctionnelle au centre INAREF" className="w-full h-[500px] object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-6 hidden lg:block">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#00D1FF]/10 flex items-center justify-center">
                  <span className="text-2xl font-heading font-bold text-[#00D1FF]">99%</span>
                </div>
                <div>
                  <p className="font-heading font-semibold text-synapse-deep">Taux de satisfaction</p>
                  <p className="text-synapse-slate text-sm font-body">Retours patients</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">À propos d'INAREF</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3 leading-tight">
              Un centre de référence en neurosciences en Afrique Centrale
            </h2>
            <p className="text-synapse-slate text-lg mt-6 leading-relaxed font-body">
              L'Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle propose une approche originale en regroupant sur un même site un centre de prise en charge spécialisé dans la prévention et la prise en charge du handicap.
            </p>
            <p className="text-synapse-slate mt-4 leading-relaxed font-body">
              Notre expertise est particulièrement orientée vers la prise en charge des maladies neurologiques et de leurs conséquences handicapantes, avec une approche essentiellement multidisciplinaire.
            </p>

            <ul className="mt-8 space-y-3">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                  <span className="text-synapse-slate font-body">{f}</span>
                </li>
              ))}
            </ul>

            <Link to="/a-propos">
              <Button size="lg" className="mt-8 bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-full px-8 font-body">
                Découvrir notre institut <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}