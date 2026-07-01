import React from "react";
import { motion } from "framer-motion";
import { Users, Award, Stethoscope, Heart } from "lucide-react";

const stats = [
  { icon: Users, value: "268+", label: "Patients soignés", sub: "Prise en charge spécialisée" },
  { icon: Stethoscope, value: "15+", label: "Spécialités médicales", sub: "Services pluridisciplinaires" },
  { icon: Award, value: "99%", label: "Taux de satisfaction", sub: "Patients satisfaits" },
  { icon: Heart, value: "10+", label: "Années d'expertise", sub: "En neurosciences" },
];

export default function StatsStrip() {
  return (
    <section className="bg-white border-b border-border/50">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-border">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center lg:px-8">
              <div className="w-10 h-10 rounded-xl bg-synapse-linen flex items-center justify-center mb-3">
                <stat.icon className="w-5 h-5 text-synapse-deep" />
              </div>
              <span className="font-heading text-3xl font-bold text-synapse-deep">{stat.value}</span>
              <p className="text-synapse-deep font-medium text-sm mt-1 font-body">{stat.label}</p>
              <p className="text-synapse-slate text-xs mt-0.5 font-body">{stat.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}