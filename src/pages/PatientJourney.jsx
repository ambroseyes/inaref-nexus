import React from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Stethoscope, Activity, HeartHandshake, Users, CheckCircle, ArrowRight, ChevronRight, Phone } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";

const steps = [
  {
    icon: Phone, step: "01", color: "bg-blue-50 text-blue-600",
    title: "Prise de contact",
    desc: "Contactez-nous par téléphone, email ou via notre formulaire en ligne. Notre équipe d'accueil vous orientera vers le service adapté à votre situation.",
    detail: "Notre secrétariat médical est disponible du lundi au vendredi de 8h à 17h et le samedi de 8h à 13h.",
  },
  {
    icon: ClipboardList, step: "02", color: "bg-indigo-50 text-indigo-600",
    title: "Consultation initiale",
    desc: "Vous êtes reçu par un médecin ou thérapeute sénior qui évalue votre situation pathologique, vos besoins thérapeutiques et définit le protocole de soins personnalisé.",
    detail: "Apportez vos bilans médicaux antérieurs, ordonnances, résultats d'imagerie et tout document médical utile.",
  },
  {
    icon: Stethoscope, step: "03", color: "bg-cyan-50 text-cyan-600",
    title: "Diagnostic & Protocole",
    desc: "Notre équipe pluridisciplinaire — neurologues, médecins rééducateurs, thérapeutes — se concerte pour établir un plan de traitement global et cohérent.",
    detail: "Cette approche multidisciplinaire est la clé de notre efficacité thérapeutique.",
  },
  {
    icon: Activity, step: "04", color: "bg-teal-50 text-teal-600",
    title: "Rééducation & Soins",
    desc: "Les thérapeutes appliquent et supervisent les protocoles dans nos unités spécialisées. Kinésithérapie, ergothérapie, orthophonie, psychomotricité selon votre besoin.",
    detail: "Les technologies avancées et les techniques validées mondialement sont intégrées aux soins.",
  },
  {
    icon: HeartHandshake, step: "05", color: "bg-emerald-50 text-emerald-600",
    title: "Réadaptation & Autonomie",
    desc: "L'objectif est d'accompagner chaque patient vers une autonomie la plus complète possible, avec une réinsertion socio-professionnelle adaptée.",
    detail: "Un suivi régulier et des ajustements de protocole sont effectués tout au long du parcours.",
  },
  {
    icon: Users, step: "06", color: "bg-violet-50 text-violet-600",
    title: "Suivi à long terme",
    desc: "Des consultations de suivi permettent d'évaluer les progrès, d'ajuster le traitement et de prévenir les rechutes. L'accompagnement des familles est inclus.",
    detail: "Nous travaillons en réseau avec d'autres spécialistes pour garantir la continuité des soins.",
  },
];

const whatToBring = [
  "Pièce d'identité (CNI, passeport)",
  "Ordonnances médicales en cours",
  "Résultats d'analyses biologiques récents",
  "Imagerie médicale (IRM, scanner, radiographies)",
  "Carnet de santé ou dossier médical",
  "Attestation d'assurance maladie le cas échéant",
  "Contacts de vos médecins traitants",
];

export default function PatientJourney() {
  return (
    <>
      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">Parcours patient</span>
        </div>
      </div>

      {/* Hero */}
      <PageBanner variant="journey">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Information patients</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Votre parcours de soins</h1>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body leading-relaxed">
            De la première prise de contact à la réadaptation complète, nous vous accompagnons à chaque étape avec une approche personnalisée et pluridisciplinaire.
          </p>
        </div>
      </PageBanner>

      {/* Steps */}
      <section className="py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-6">
          <div className="space-y-8">
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
                <div className={`flex gap-6 lg:gap-10 ${i % 2 !== 0 ? "flex-row-reverse" : ""}`}>
                  {/* Step number + icon */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center shadow-sm`}>
                      <step.icon className="w-8 h-8" />
                    </div>
                    {i < steps.length - 1 && <div className="w-0.5 h-12 bg-border" />}
                  </div>
                  {/* Content */}
                  <div className="flex-1 pb-8">
                    <span className="text-[#00D1FF] text-xs font-bold uppercase tracking-widest font-body">Étape {step.step}</span>
                    <h2 className="font-heading text-2xl font-bold text-synapse-deep mt-1">{step.title}</h2>
                    <p className="text-synapse-slate mt-3 leading-relaxed font-body">{step.desc}</p>
                    <div className="mt-4 flex items-start gap-2 p-4 bg-synapse-linen rounded-xl">
                      <CheckCircle className="w-4 h-4 text-[#00D1FF] mt-0.5 shrink-0" />
                      <p className="text-sm text-synapse-slate font-body">{step.detail}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What to bring */}
      <section className="py-16 bg-synapse-linen">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep mb-6">Que faut-il apporter ?</h2>
              <ul className="space-y-3">
                {whatToBring.map((item, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                    <span className="text-synapse-slate font-body">{item}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep mb-6">Prêt à commencer ?</h2>
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-heading font-semibold text-synapse-deep text-lg">Prendre rendez-vous</h3>
                <p className="text-synapse-slate text-sm font-body mt-2">Réservez votre première consultation en ligne. Notre équipe vous contactera pour confirmer.</p>
                <Link to="/rendez-vous" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-synapse-deep text-white rounded-full text-sm font-body font-medium">
                  Demander un rendez-vous <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="bg-synapse-deep rounded-2xl p-6 text-white">
                <h3 className="font-heading font-semibold text-lg">Urgences & Questions</h3>
                <p className="text-white/70 text-sm font-body mt-2">En cas d'urgence ou pour toute question, contactez directement notre équipe.</p>
                <div className="mt-4 space-y-2">
                  <a href="tel:+237657751413" className="flex items-center gap-2 text-[#00D1FF] text-sm font-body">
                    <Phone className="w-4 h-4" /> (+237) 657 751 413
                  </a>
                  <a href="tel:+237651681474" className="flex items-center gap-2 text-[#00D1FF] text-sm font-body">
                    <Phone className="w-4 h-4" /> (+237) 651 681 474
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}