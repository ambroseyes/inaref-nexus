import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight, Phone, Search } from "lucide-react";
import { motion } from "framer-motion";

const HERO_IMG = "https://centre.inaref.com/wp-content/uploads/slider/cache/1d2dc01de6faf49207e1226982924fe1/WhatsApp-Image-2022-11-04-at-10.44.43-768x512-1.jpg";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-synapse-deep min-h-[88vh] flex items-center">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={HERO_IMG} alt="Centre INAREF — Institut de Neurosciences" className="w-full h-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-synapse-deep via-synapse-deep/90 to-synapse-deep/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-synapse-deep/60 via-transparent to-transparent" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-20 right-10 w-64 h-64 rounded-full bg-[#00D1FF]/5 blur-3xl" />
      <div className="absolute bottom-10 left-20 w-48 h-48 rounded-full bg-[#00D1FF]/3 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-0 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left — Content */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {/* Badge */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2 mb-8">
              <div className="w-2 h-2 rounded-full bg-[#00D1FF] animate-pulse" />
              <span className="text-white/80 text-sm font-body">Centre de référence en neurosciences — Afrique Centrale</span>
            </motion.div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.05]">
              Institut de<br />
              <span className="text-[#00D1FF]">Neuro Sciences</span>
              <br />
              <span className="text-3xl sm:text-4xl lg:text-5xl text-white/85">Appliquées et de Rééducation Fonctionnelle</span>
            </h1>

            <p className="text-white/70 text-lg lg:text-xl max-w-lg mt-8 leading-relaxed font-body">
              Spécialisé dans la prise en charge des pathologies neurologiques, la rééducation et la réadaptation. Une approche pluridisciplinaire pour votre autonomie.
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <Link to="/rendez-vous">
                <Button size="lg" className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-8 h-14 text-base w-full sm:w-auto shadow-lg shadow-[#00D1FF]/20">
                  <Calendar className="w-5 h-5 mr-2" />
                  Prendre rendez-vous
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="border-white/25 text-white hover:bg-white/10 hover:border-white/40 rounded-full px-8 h-14 text-base w-full sm:w-auto backdrop-blur-sm">
                  Nos spécialités <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Search bar */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="mt-8">
              <Link to="/recherche" className="flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-5 py-3 max-w-sm hover:bg-white/15 transition-colors group">
                <Search className="w-4 h-4 text-white/50 group-hover:text-white/80 transition-colors" />
                <span className="text-white/50 text-sm font-body group-hover:text-white/70 transition-colors">Rechercher un service, un médecin...</span>
              </Link>
            </motion.div>

            {/* Emergency contact */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
              className="mt-10 pt-8 border-t border-white/10">
              <p className="text-white/40 text-xs font-body uppercase tracking-wider mb-3">Urgences & Contact</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="tel:+237657751413" className="flex items-center gap-3 text-white hover:text-[#00D1FF] transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-[#00D1FF]/15 flex items-center justify-center group-hover:bg-[#00D1FF]/25 transition-colors">
                    <Phone className="w-4 h-4 text-[#00D1FF]" />
                  </div>
                  <span className="font-heading font-semibold">+237 657 751 413</span>
                </a>
                <a href="tel:+237651681474" className="flex items-center gap-3 text-white/60 hover:text-[#00D1FF] transition-colors">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-white/40" />
                  </div>
                  <span className="font-heading font-semibold">+237 651 681 474</span>
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right — Feature cards */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {[
                { num: "268", label: "Soins prodigués", desc: "Prises en charge", accent: true },
                { num: "17", label: "Spécialistes", desc: "Équipe dédiée" },
                { num: "99%", label: "Satisfaction", desc: "Qualité des soins" },
                { num: "7", label: "Départements", desc: "Services médicaux" },
              ].map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                  className={`rounded-2xl p-6 border transition-all ${stat.accent ? "bg-[#00D1FF]/10 border-[#00D1FF]/20" : "bg-white/5 border-white/10"}`}>
                  <span className="font-heading text-4xl font-bold text-[#00D1FF]">{stat.num}</span>
                  <p className="text-white font-semibold text-sm mt-2 font-body">{stat.label}</p>
                  <p className="text-white/40 text-xs mt-0.5 font-body">{stat.desc}</p>
                </motion.div>
              ))}
            </div>

            {/* Info card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
              className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-6">
              <p className="text-white/50 text-xs font-body uppercase tracking-wider mb-3">Services phares</p>
              <div className="flex flex-wrap gap-2">
                {["Neurologie pédiatrique", "Neuro réhabilitation", "Rééducation Neurolocomotrice", "Réhabilitation Neuropsychologique"].map((s) => (
                  <Link key={s} to="/services" className="text-xs bg-white/10 text-white/70 px-3 py-1 rounded-full hover:bg-[#00D1FF]/20 hover:text-white transition-colors font-body">{s}</Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}