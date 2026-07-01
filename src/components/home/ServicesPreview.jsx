import React from "react";
import { Link } from "react-router-dom";
import { Brain, Heart, Baby, Activity, Stethoscope, Bone, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const departments = [
  { icon: Stethoscope, title: "Médecine Générale", desc: "Consultations externes, soins infirmiers et ambulatoires pour un suivi médical complet.", color: "bg-blue-50 text-blue-600", href: "/services?dept=medecine-generale" },
  { icon: Brain, title: "Neurologie Adulte", desc: "Consultation neurologique, neuromodulation, neurophysiologie, échographie vasculaire et neuronutrition.", color: "bg-indigo-50 text-indigo-600", href: "/services?dept=neurologie-adulte" },
  { icon: Baby, title: "Neurologie Pédiatrique", desc: "Consultation spécialisée et unité d'EEG dédiée aux enfants.", color: "bg-pink-50 text-pink-600", href: "/services?dept=neurologie-pediatrique" },
  { icon: Activity, title: "Rééducation Adulte & Gériatrique", desc: "Kinésithérapie, massothérapie, ergothérapie, et prise en charge mémoire et cognition.", color: "bg-emerald-50 text-emerald-600", href: "/services?dept=reeducation-adulte" },
  { icon: Heart, title: "Rééducation Pédiatrique", desc: "Kinésithérapie, ergothérapie, psychomotricité et orthophonie pour les enfants.", color: "bg-orange-50 text-orange-600", href: "/services?dept=reeducation-pediatrique" },
  { icon: Bone, title: "Rééducation Ostéoarticulaire", desc: "Kinésithérapie adulte, mécanothérapie et activité physique adaptée.", color: "bg-purple-50 text-purple-600", href: "/services?dept=reeducation-osteoarticulaire" },
];

export default function ServicesPreview() {
  return (
    <section className="py-20 lg:py-28 bg-synapse-linen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nos services</span>
          <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">
            Des soins spécialisés<br />pour chaque patient
          </h2>
          <p className="text-synapse-slate text-lg mt-4 font-body">
            Notre approche multidisciplinaire regroupe neurologues, médecins rééducateurs et thérapeutes spécialisés sur un même site.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={dept.href} className="group block bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 h-full border border-transparent hover:border-[#00D1FF]/20">
                <div className={`w-14 h-14 rounded-2xl ${dept.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <dept.icon className="w-7 h-7" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-synapse-deep group-hover:text-synapse-deep">{dept.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{dept.desc}</p>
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