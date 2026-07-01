import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, Clock, ChevronRight, ArrowRight, Microscope, Monitor, Activity, Building } from "lucide-react";
import { motion } from "framer-motion";
import PhotoGallery from "@/components/medicalcenter/PhotoGallery";

const BANNER = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";
const IMG1 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124824.jpg";
const IMG2 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124838.jpg";
const IMG3 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123938.jpg";
const IMG4 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123908.jpg";
const IMG5 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123934.jpg";
const IMG6 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124625.jpg";

const facilities = [
  { icon: Microscope, title: "Laboratoire d'Analyse Médicale", desc: "Analyses biologiques spécialisées pour le diagnostic et le suivi des pathologies neurologiques et musculaires." },
  { icon: Monitor, title: "Imagerie Médicale", desc: "Équipements d'imagerie pour le diagnostic précis des pathologies cérébrales, médullaires et ostéoarticulaires." },
  { icon: Activity, title: "Neurophysiologie & EEG", desc: "Unité d'électroencéphalographie pour l'exploration fonctionnelle du système nerveux et le diagnostic des épilepsies." },
  { icon: Building, title: "Salles de Rééducation", desc: "Espaces équipés et adaptés pour la kinésithérapie, l'ergothérapie, la psychomotricité et la mécanothérapie." },
];

const gallery = [IMG1, IMG2, IMG3, IMG4, IMG5, IMG6];

export default function MedicalCenter() {
  return (
    <>
      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">Centre médical</span>
        </div>
      </div>

      {/* Hero */}
      <section className="relative bg-synapse-deep min-h-[60vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={BANNER} alt="Centre INAREF Yaoundé" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-synapse-deep via-synapse-deep/80 to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Yaoundé, Cameroun</span>
            <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4 leading-tight">
              Le Centre INAREF
            </h1>
            <p className="text-white/70 text-xl mt-6 leading-relaxed font-body">
              Notre centre médical à Odza, Yaoundé, est spécialisé dans la prise en charge des pathologies neurologiques adultes et pédiatriques, la rééducation fonctionnelle et la réadaptation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#00D1FF] text-synapse-deep rounded-full font-semibold hover:bg-[#00D1FF]/90 transition-colors font-body">
                Prendre rendez-vous
              </Link>
              <Link to="/services" className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/25 text-white rounded-full hover:bg-white/10 transition-colors font-body">
                Voir les services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre spécialisation</span>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle</h2>
              <div className="mt-6 space-y-4 text-synapse-slate font-body leading-relaxed">
                <p>
                  Notre centre est spécialisé dans la prise en charge des pathologies infantiles, adultes et des personnes âgées nécessitant des soins spécialisés, de rééducation, de réadaptation et de réinsertion socio-professionnelle.
                </p>
                <p>
                  Notre expertise est particulièrement orientée vers la prise en charge des maladies neurologiques et de leurs conséquences handicapantes telles que les <strong className="text-synapse-deep">AVC, la maladie d'Alzheimer, la maladie de Parkinson, la sclérose latérale amyotrophique (SLA), le syndrome de Guillain-Barré</strong>, les traumatismes crâniens ou vertébro-médullaires.
                </p>
                <p>
                  Nos autres axes de travail concernent le handicap lié aux pathologies du vieillissement, ostéoarticulaires et rhumatologiques, ainsi que les problématiques liées à l'alimentation, à l'hygiène de vie et aux activités physiques adaptées.
                </p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="grid grid-cols-2 gap-3">
              {[IMG1, IMG2, IMG3, IMG4].map((src, i) => (
                <div key={i} className="overflow-hidden rounded-2xl aspect-square shadow-sm">
                  <img src={src} alt={`Centre INAREF ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Photo Gallery */}
      <PhotoGallery />

      {/* Facilities */}
      <section className="py-16 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Infrastructure</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Services médico-techniques</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {facilities.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm text-center">
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep mx-auto flex items-center justify-center mb-5">
                  <f.icon className="w-7 h-7 text-[#00D1FF]" />
                </div>
                <h3 className="font-heading font-semibold text-synapse-deep">{f.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Map */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Info */}
            <div>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nous trouver</span>
              <h2 className="font-heading text-3xl font-bold text-synapse-deep mt-3">Informations pratiques</h2>
              <div className="mt-8 space-y-6">
                {[
                  { icon: MapPin, title: "Adresse", lines: ["Odza, Yaoundé", "Cameroun"] },
                  { icon: Phone, title: "Téléphone", lines: ["(+237) 657 751 413", "(+237) 651 681 474"], links: ["tel:+237657751413", "tel:+237651681474"] },
                  { icon: Clock, title: "Horaires d'ouverture", lines: ["Lundi – Vendredi : 8h00 – 17h00", "Samedi : 8h00 – 13h00", "Dimanche : Fermé"] },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-synapse-deep flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5 text-[#00D1FF]" />
                    </div>
                    <div>
                      <p className="font-heading font-semibold text-synapse-deep">{item.title}</p>
                      {item.lines.map((line, j) => (
                        item.links ? (
                          <a key={j} href={item.links[j]} className="block text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm mt-0.5">{line}</a>
                        ) : (
                          <p key={j} className="text-synapse-slate font-body text-sm mt-0.5">{line}</p>
                        )
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-6 py-3 bg-synapse-deep text-white rounded-full font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
                  <Phone className="w-4 h-4" /> Prendre rendez-vous
                </Link>
              </div>
            </div>
            {/* Map */}
            <div className="rounded-2xl overflow-hidden shadow-xl h-80 lg:h-auto">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.8!2d11.56!3d3.84!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sOdza%2C+Yaound%C3%A9!5e0!3m2!1sfr!2scm!4v1"
                width="100%" height="100%" style={{ border: 0, minHeight: 320 }} allowFullScreen loading="lazy" title="Localisation INAREF Yaoundé"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}