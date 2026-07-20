import React from "react";
import { Link } from "react-router-dom";
import { Brain, Heart, Users, Activity, Bone, Stethoscope, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const departments = [
  { icon: Activity, title: "Rééducation des Douleurs Neuropathiques", desc: "Prise en charge spécialisée des douleurs neuropathiques chroniques.", path: "/services", color: "from-cyan-500/10 to-cyan-600/5", iconBg: "bg-cyan-50 text-cyan-600" },
  { icon: Brain, title: "Neurologie Adulte", desc: "Consultation, neuromodulation, échographie vasculaire, neurophysiologie, diététique.", path: "/services", color: "from-violet-500/10 to-violet-600/5", iconBg: "bg-violet-50 text-violet-600" },
  { icon: Heart, title: "Neurologie Pédiatrique", desc: "Consultation pédiatrique spécialisée et unité d'EEG.", path: "/services", color: "from-pink-500/10 to-pink-600/5", iconBg: "bg-pink-50 text-pink-600" },
  { icon: Users, title: "Rééducation Adulte & Gériatrie", desc: "Kinésithérapie, massothérapie, ergothérapie, mémoire et cognition.", path: "/services", color: "from-emerald-500/10 to-emerald-600/5", iconBg: "bg-emerald-50 text-emerald-600" },
  { icon: Activity, title: "Rééducation Pédiatrique", desc: "Kinésithérapie, psychomotricité et orthophonie pour enfants.", path: "/services", color: "from-amber-500/10 to-amber-600/5", iconBg: "bg-amber-50 text-amber-600" },
  { icon: Bone, title: "Rééducation Ostéoarticulaire", desc: "Kinésithérapie adulte et mécanothérapie pour les pathologies articulaires.", path: "/services", color: "from-teal-500/10 to-teal-600/5", iconBg: "bg-teal-50 text-teal-600" },
];

export default function ServicesPreview() {
  return (
    <section className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nos spécialités</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">Services médicaux</h2>
            <p className="text-synapse-slate text-lg mt-4 max-w-xl font-body">
              Une offre pluridisciplinaire complète pour la prise en charge neurologique, la rééducation fonctionnelle et la réadaptation.
            </p>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 text-synapse-deep font-semibold hover:text-[#00D1FF] transition-colors font-body shrink-0">
            Tous les services <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link to={dept.path} className={`group block rounded-2xl p-7 bg-gradient-to-br ${dept.color} border border-border/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 h-full`}>
                <div className={`w-12 h-12 rounded-2xl ${dept.iconBg} flex items-center justify-center mb-5`}>
                  <dept.icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{dept.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{dept.desc}</p>
                <span className="inline-flex items-center gap-1 text-[#00D1FF] text-sm font-medium mt-5 group-hover:gap-2 transition-all font-body">
                  En savoir plus <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}