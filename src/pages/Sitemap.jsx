import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home, Stethoscope, GraduationCap, HelpCircle, Map as MapIcon } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";

const groups = [
  { icon: Home, title: "Le centre", links: [
    { label: "Accueil", path: "/" },
    { label: "L'Institution", path: "/a-propos" },
    { label: "Notre équipe", path: "/medecins" },
    { label: "Galerie", path: "/gallery" },
    { label: "Carrières", path: "/careers" },
    { label: "Contact", path: "/contact" },
  ]},
  { icon: Stethoscope, title: "Soins & services", links: [
    { label: "Nos services", path: "/services" },
    { label: "Prendre rendez-vous", path: "/rendez-vous" },
    { label: "Parcours patient", path: "/parcours-patient" },
    { label: "Ressources patients", path: "/patient-resources" },
  ]},
  { icon: GraduationCap, title: "Connaissances & formation", links: [
    { label: "Centre de connaissances & formation", path: "/centre-de-formation" },
    { label: "Recherche & Publications", path: "/research" },
    { label: "Actualités", path: "/actualites" },
  ]},
  { icon: HelpCircle, title: "Aide & informations", links: [
    { label: "FAQ", path: "/faq" },
    { label: "Plan du site", path: "/sitemap" },
  ]},
];

export default function Sitemap() {
  useSEO({ title: "Plan du site — INAREF", description: "Toutes les pages du site INAREF réunies sur une seule page pour une navigation rapide et claire.", canonical: "/sitemap" });
  return (
    <>
      <PageBanner variant="default">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Plan du site</span>
          </div>
          <div className="flex items-center gap-3">
            <MapIcon className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Plan du site</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">Toutes les pages de l'INAREF réunies pour une navigation rapide et claire.</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-6">
            {groups.map((g, gi) => (
              <motion.div key={gi} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: gi * 0.08 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-7">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-synapse-deep flex items-center justify-center"><g.icon className="w-5 h-5 text-[#00D1FF]" /></div>
                  <h2 className="font-heading text-lg font-semibold text-synapse-deep">{g.title}</h2>
                </div>
                <ul className="space-y-2.5">
                  {g.links.map((l) => (
                    <li key={l.path}>
                      <Link to={l.path} className="flex items-center gap-2 text-synapse-slate text-sm font-body hover:text-[#00D1FF] transition-colors">
                        <ChevronRight className="w-4 h-4 text-[#00D1FF]" /> {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}