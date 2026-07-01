import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Users, Award, Globe, Heart } from "lucide-react";
import { motion } from "framer-motion";

const GARDEN_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/7cd21470a_generated_00ca50b7.png";
const REHAB_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/7c6c3bd0a_generated_a25b8693.png";

const values = [
  { icon: Users, title: "Approche Multidisciplinaire", desc: "Neurologues, médecins rééducateurs et thérapeutes paramédicaux travaillent en étroite collaboration." },
  { icon: Award, title: "Excellence Clinique", desc: "Nous associons les techniques et technologies avancées qui ont fait leurs preuves à l'échelle mondiale." },
  { icon: Globe, title: "Vision Panafricaine", desc: "Pionnier de la prise en charge neurologique spécialisée en Afrique Centrale et en Afrique subsaharienne." },
  { icon: Heart, title: "Soins Centrés sur le Patient", desc: "Chaque protocole est personnalisé pour obtenir une autonomie la plus complète possible." },
];

export default function About() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-synapse-deep py-20 lg:py-28">
        <div className="absolute inset-0 opacity-20">
          <img src={GARDEN_IMG} alt="Jardin INAREF" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre institut</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">À propos d'INAREF</h1>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body">
            Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle — un centre d'excellence dédié à la neurologie et à la réhabilitation.
          </p>
        </div>
      </section>

      {/* Préambule */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Préambule</span>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Un contexte en évolution</h2>
              <p className="text-synapse-slate text-lg mt-6 leading-relaxed font-body">
                L'évolution des sociétés au Cameroun et en Afrique subsaharienne est marquée par la modification des modes de vie et la recrudescence de facteurs de risque et de pathologies autrefois sous-diagnostiquées ou peu fréquentes.
              </p>
              <p className="text-synapse-slate mt-4 leading-relaxed font-body">
                Parmi celles-ci, les pathologies neurologiques ont un poids de plus en plus important, notamment les troubles liés au vieillissement et autres pathologies handicapantes. Elles impactent, du fait des divers types de déficiences et de handicap qu'elles génèrent, le quotidien de nos sociétés et nécessitent des réponses adaptées et efficaces.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-3xl overflow-hidden shadow-2xl">
              <img src={REHAB_IMG} alt="Rééducation au centre INAREF" className="w-full h-[400px] object-cover" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* L'Institution */}
      <section className="py-20 lg:py-28 bg-synapse-linen">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">L'institution</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Notre mission</h2>
          </div>
          <div className="space-y-6 text-synapse-slate text-lg leading-relaxed font-body">
            <p>
              Notre centre est spécialisé dans la prise en charge des pathologies infantiles, adultes et des personnes âgées nécessitant des soins spécialisés, de rééducation, de réadaptation et de réinsertion socio-professionnelle.
            </p>
            <p>
              Notre expertise est particulièrement orientée vers la prise en charge des maladies neurologiques et de leurs conséquences handicapantes telles que les AVC, la maladie d'Alzheimer, la maladie de Parkinson, la sclérose latérale amyotrophique, le syndrome de Guillain-Barré, les traumatismes crâniens ou vertébro-médullaires.
            </p>
            <p>
              Nos autres axes de travail concernent en outre le handicap lié aux pathologies du vieillissement, ostéoarticulaires et rhumatologiques, ainsi que les problématiques liées à l'alimentation, à l'hygiène de vie et aux activités physiques adaptées.
            </p>
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nos valeurs</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Ce qui nous distingue</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-8">
            {values.map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex gap-5 p-8 bg-white rounded-2xl border border-border/50 shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep flex items-center justify-center shrink-0">
                  <v.icon className="w-7 h-7 text-[#00D1FF]" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-semibold text-synapse-deep">{v.title}</h3>
                  <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{v.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section className="py-20 lg:py-28 bg-synapse-deep">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Méthodologie</span>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white mt-3">Notre approche de soins</h2>
          <p className="text-white/70 text-lg mt-8 leading-relaxed font-body">
            Notre particularité est de regrouper sur un même site neurologues, médecins rééducateurs et autres médecins spécialistes, travaillant en étroite collaboration avec des thérapeutes paramédicaux de rééducation fonctionnelle et de soins connexes.
          </p>
          <p className="text-white/60 text-lg mt-4 leading-relaxed font-body">
            L'approche est essentiellement multidisciplinaire. Ainsi, plusieurs unités impliquant divers thérapeutes sont généralement sollicitées dans les prises en charge pour obtenir une autonomie la plus complète possible de nos patients.
          </p>
          <Link to="/centre-medical">
            <Button size="lg" className="mt-10 bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-8 font-body">
              Découvrir le centre médical <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}