import React from "react";
import { Link } from "react-router-dom";
import { Calendar, Phone, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const BG = "https://centre.inaref.com/wp-content/uploads/slider/cache/bab9a7d51991452d196adfa5f13b5643/20221123_124824.jpg";

export default function CTASection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="absolute inset-0">
        <img src={BG} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-synapse-deep/85" />
      </div>
      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Votre santé, notre priorité</span>
          <h2 className="font-heading text-3xl lg:text-5xl font-bold text-white mt-4 leading-tight">
            Prenez rendez-vous avec<br className="hidden sm:block" /> nos spécialistes
          </h2>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body leading-relaxed">
            Notre équipe de médecins et thérapeutes est prête à vous accueillir et à définir avec vous le protocole de soins le mieux adapté à votre situation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Link to="/rendez-vous" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#00D1FF] text-synapse-deep rounded-full font-semibold text-base hover:bg-[#00D1FF]/90 transition-colors shadow-lg shadow-[#00D1FF]/20 font-body">
              <Calendar className="w-5 h-5" /> Demander un rendez-vous
            </Link>
            <a href="tel:+237657751413" className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-white/25 text-white rounded-full font-semibold text-base hover:bg-white/10 transition-colors backdrop-blur-sm font-body">
              <Phone className="w-5 h-5" /> (+237) 657 751 413
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-8 text-white/50 text-sm font-body">
            {["Prise en charge neurologique", "Rééducation fonctionnelle", "Équipe pluridisciplinaire", "Suivi personnalisé"].map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D1FF]" /> {s}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}