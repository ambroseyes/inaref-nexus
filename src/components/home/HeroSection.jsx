import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight, Phone } from "lucide-react";
import { motion } from "framer-motion";

const HERO_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/ee148970b_generated_79305590.png";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-synapse-deep min-h-[85vh] flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img src={HERO_IMG} alt="Médecin neurologue INAREF examinant un scan cérébral" className="w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-synapse-deep via-synapse-deep/95 to-synapse-deep/60" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-0 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left - Content */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-8">
              <div className="w-2 h-2 rounded-full bg-[#00D1FF] animate-pulse" />
              <span className="text-white/80 text-sm font-body">Centre d'excellence en neurosciences</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-tight">
              L'Institut de
              <span className="block text-[#00D1FF]">Neurosciences</span>
              <span className="block text-white/90 text-3xl sm:text-4xl lg:text-5xl mt-2">& Rééducation Fonctionnelle</span>
            </h1>

            <p className="text-white/70 text-lg lg:text-xl max-w-xl mt-8 leading-relaxed font-body">
              Spécialisé dans la prise en charge des pathologies neurologiques, la rééducation et la réadaptation. Un centre de référence en Afrique Centrale.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <Link to="/rendez-vous">
                <Button size="lg" className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-8 h-14 text-base w-full sm:w-auto">
                  <Calendar className="w-5 h-5 mr-2" />
                  Prendre rendez-vous
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-14 text-base w-full sm:w-auto">
                  Nos services <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Emergency Contact */}
            <div className="mt-10 pt-8 border-t border-white/10">
              <p className="text-white/50 text-xs font-body uppercase tracking-wider mb-2">Urgences 24h/24</p>
              <a href="tel:+237657751413" className="flex items-center gap-3 text-white hover:text-[#00D1FF] transition-colors">
                <div className="w-10 h-10 rounded-full bg-[#00D1FF]/20 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-[#00D1FF]" />
                </div>
                <span className="text-xl font-heading font-semibold">(+237) 657 751 413</span>
              </a>
            </div>
          </motion.div>

          {/* Right - Stats Cards */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.3 }} className="hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {[
                { num: "268+", label: "Patients soignés", desc: "Soins spécialisés" },
                { num: "15+", label: "Spécialités", desc: "Services médicaux" },
                { num: "99%", label: "Satisfaction", desc: "Taux de satisfaction" },
                { num: "10+", label: "Années", desc: "D'expertise" },
              ].map((stat, i) => (
                <div key={i} className="glass-card rounded-2xl p-6 bg-white/5 backdrop-blur-md border border-white/10">
                  <span className="text-3xl font-heading font-bold text-[#00D1FF]">{stat.num}</span>
                  <p className="text-white font-medium text-sm mt-2">{stat.label}</p>
                  <p className="text-white/50 text-xs mt-0.5">{stat.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}