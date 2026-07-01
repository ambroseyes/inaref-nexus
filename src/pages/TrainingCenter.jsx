import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Clock, ArrowLeft, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function TrainingCenter() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-synapse-linen px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-center max-w-xl">
        <div className="w-24 h-24 rounded-3xl bg-synapse-deep mx-auto flex items-center justify-center mb-8 shadow-xl">
          <GraduationCap className="w-12 h-12 text-[#00D1FF]" />
        </div>
        <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Bientôt disponible</span>
        <h1 className="font-heading text-4xl lg:text-5xl font-bold text-synapse-deep mt-4">Centre de Formation</h1>
        <p className="text-synapse-slate text-lg mt-6 leading-relaxed font-body">
          L'Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle développe actuellement un centre de formation de pointe dédié aux professionnels de santé, thérapeutes et chercheurs en neurosciences.
        </p>
        <div className="mt-8 grid sm:grid-cols-3 gap-4 text-left">
          {[
            { label: "Séminaires & Webinaires", desc: "Formations continues et conférences internationales" },
            { label: "Thérapie manuelle", desc: "Programmes certifiants pour thérapeutes" },
            { label: "Neurosciences cliniques", desc: "Modules spécialisés en neurorééducation" },
          ].map((item, i) => (
            <div key={i} className="bg-white p-4 rounded-xl border border-border/50">
              <p className="font-heading font-semibold text-synapse-deep text-sm">{item.label}</p>
              <p className="text-synapse-slate text-xs mt-1 font-body">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-2 mt-8 text-synapse-slate text-sm font-body">
          <Clock className="w-4 h-4 text-[#00D1FF]" />
          Module en cours de développement — lancement prévu prochainement
        </div>
        <div className="flex gap-3 justify-center mt-8">
          <Link to="/">
            <Button variant="outline" className="rounded-full font-body">
              <ArrowLeft className="w-4 h-4 mr-2" /> Retour à l'accueil
            </Button>
          </Link>
          <Link to="/contact">
            <Button className="rounded-full bg-synapse-deep text-white font-body">
              <Bell className="w-4 h-4 mr-2" /> Être informé
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}