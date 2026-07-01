import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, MapPin, Phone, Clock, Shield, Microscope, Users } from "lucide-react";
import { motion } from "framer-motion";

const BUILDING_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/4414017c2_generated_0c645c69.png";
const LAB_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/a121e149b_generated_74f727b2.png";
const PEDI_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/94d1a0f86_generated_0a06ded3.png";

const facilities = [
  { icon: Microscope, title: "Laboratoire d'analyse médicale", desc: "Analyses biologiques complètes pour un diagnostic précis et rapide." },
  { icon: Shield, title: "Imagerie médicale", desc: "Technologies d'imagerie avancées incluant échographie vasculaire et EEG." },
  { icon: Users, title: "Salles de rééducation", desc: "Espaces équipés pour la kinésithérapie, l'ergothérapie et la mécanothérapie." },
  { icon: Clock, title: "Soins ambulatoires", desc: "Prise en charge en journée sans nécessité d'hospitalisation." },
];

export default function MedicalCenter() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-synapse-deep py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <img src={BUILDING_IMG} alt="Centre INAREF" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre établissement</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Centre Médical INAREF</h1>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body">
            Un centre spécialisé dans la prise en charge des pathologies neurologiques, la rééducation et la réadaptation, situé à Odza, Yaoundé.
          </p>
        </div>
      </section>

      {/* About the center */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep">Un espace dédié à l'excellence médicale</h2>
              <p className="text-synapse-slate text-lg mt-6 leading-relaxed font-body">
                Le centre INAREF est spécialisé dans la prise en charge des pathologies infantiles, adultes et des personnes âgées nécessitant des soins spécialisés, de rééducation, de réadaptation et de réinsertion socio-professionnelle.
              </p>
              <p className="text-synapse-slate mt-4 leading-relaxed font-body">
                Notre expertise est orientée vers les maladies neurologiques et leurs conséquences handicapantes : AVC, maladie d'Alzheimer, maladie de Parkinson, sclérose latérale amyotrophique, syndrome de Guillain-Barré, traumatismes crâniens et vertébro-médullaires.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <Link to="/rendez-vous">
                  <Button className="bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-full px-6 font-body">
                    <Calendar className="w-4 h-4 mr-2" /> Prendre rendez-vous
                  </Button>
                </Link>
                <Link to="/services">
                  <Button variant="outline" className="rounded-full px-6 font-body">
                    Voir les services <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img src={LAB_IMG} alt="Laboratoire de neurosciences INAREF" className="rounded-2xl shadow-lg w-full h-48 object-cover" />
              <img src={PEDI_IMG} alt="Consultation pédiatrique INAREF" className="rounded-2xl shadow-lg w-full h-48 object-cover mt-8" />
              <img src={BUILDING_IMG} alt="Bâtiment INAREF" className="rounded-2xl shadow-lg w-full h-48 object-cover" />
              <img src="https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/7c6c3bd0a_generated_a25b8693.png" alt="Salle de rééducation INAREF" className="rounded-2xl shadow-lg w-full h-48 object-cover mt-8" />
            </div>
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="py-20 lg:py-28 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Équipements</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Services médico-techniques</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {facilities.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-white rounded-2xl p-8 text-center shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-synapse-deep mx-auto flex items-center justify-center mb-5">
                  <f.icon className="w-8 h-8 text-[#00D1FF]" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{f.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 font-body">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Localisation</span>
              <h2 className="font-heading text-3xl font-bold text-synapse-deep mt-3">Comment nous trouver</h2>
              <div className="mt-8 space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 text-[#00D1FF] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-synapse-deep font-body">Adresse</p>
                    <p className="text-synapse-slate font-body">Odza, Yaoundé, Cameroun</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Phone className="w-6 h-6 text-[#00D1FF] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-synapse-deep font-body">Téléphone</p>
                    <a href="tel:+237657751413" className="text-synapse-slate hover:text-[#00D1FF] font-body">(+237) 657 751 413</a>
                    <br />
                    <a href="tel:+237651681474" className="text-synapse-slate hover:text-[#00D1FF] font-body">(+237) 651 681 474</a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Clock className="w-6 h-6 text-[#00D1FF] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-synapse-deep font-body">Horaires</p>
                    <p className="text-synapse-slate font-body">Lundi - Vendredi : 8h00 - 17h00</p>
                    <p className="text-synapse-slate font-body">Samedi : 8h00 - 13h00</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-lg h-80 lg:h-auto">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.7!2d11.55!3d3.83!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sOdza%2C+Yaound%C3%A9!5e0!3m2!1sfr!2scm!4v1"
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="Localisation INAREF"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}