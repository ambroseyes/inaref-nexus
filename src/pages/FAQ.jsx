import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { HelpCircle, ChevronRight } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";

const staticFaqs = [
  { id: "s1", question: "Comment prendre rendez-vous à l'INAREF ?", answer: "Vous pouvez prendre rendez-vous en ligne via notre formulaire de rendez-vous, par téléphone au (+237) 657 751 413 ou par email à admissions@inaref.com. Notre équipe vous confirmera votre rendez-vous dans les plus brefs délais.", category: "Rendez-vous" },
  { id: "s2", question: "Quels types de pathologies prenez-vous en charge ?", answer: "Nous prenons en charge les pathologies neurologiques (AVC, Alzheimer, Parkinson, SLA, Guillain-Barré, traumatismes crâniens), les maladies pédiatriques, les pathologies du vieillissement, les affections ostéoarticulaires et rhumatologiques.", category: "Services" },
  { id: "s3", question: "Quelles sont vos heures d'ouverture ?", answer: "Le centre est ouvert du lundi au vendredi de 8h00 à 17h00 et le samedi de 8h00 à 13h00. En cas d'urgence, vous pouvez nous joindre au (+237) 657 751 413.", category: "Général" },
  { id: "s4", question: "Comment fonctionne le parcours de soins à l'INAREF ?", answer: "Les patients sont d'abord consultés par nos médecins et thérapeutes séniors qui évaluent la situation pathologique et définissent le protocole de soins. Ils sont ensuite orientés vers les unités spécialisées où thérapeutes et médecins travaillent en collaboration multidisciplinaire.", category: "Parcours patient" },
  { id: "s5", question: "Proposez-vous des soins pour les enfants ?", answer: "Oui, nous disposons d'un département complet de neurologie pédiatrique et de rééducation pédiatrique incluant la kinésithérapie pédiatrique, la psychomotricité, l'orthophonie et une unité d'EEG.", category: "Services" },
  { id: "s6", question: "Quels sont les modes de paiement acceptés ?", answer: "Nous acceptons le règlement en espèces, par mobile money (MTN MoMo, Orange Money) et par virement bancaire. Pour les assurances, veuillez nous contacter directement pour vérifier votre couverture.", category: "Paiement" },
  { id: "s7", question: "Où est situé le centre INAREF ?", answer: "Le centre INAREF est situé à Odza, Yaoundé, Cameroun. Vous pouvez nous contacter pour des indications détaillées ou consulter notre page Contact pour voir la carte.", category: "Général" },
  { id: "s8", question: "Est-ce que les séances de rééducation sont remboursées ?", answer: "La prise en charge dépend de votre assurance maladie. Nous vous conseillons de contacter votre assureur avant votre première consultation pour connaître les modalités de remboursement.", category: "Paiement" },
];

const categories = ["Tous", "Général", "Rendez-vous", "Services", "Rééducation", "Neurologie", "Paiement", "Parcours patient"];

export default function FAQ() {
  const [dbFaqs, setDbFaqs] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Tous");

  useEffect(() => {
    base44.entities.FAQ.list("order", 50).then(setDbFaqs);
  }, []);

  const allFaqs = [...staticFaqs, ...dbFaqs];
  const filtered = activeCategory === "Tous" ? allFaqs : allFaqs.filter((f) => f.category === activeCategory);

  return (
    <>
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">FAQ</span>
        </div>
      </div>

      <PageBanner variant="faq">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Support</span>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white mt-4">Questions fréquentes</h1>
          <p className="text-white/70 text-lg mt-4 font-body">Retrouvez les réponses aux questions les plus posées par nos patients.</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24">
        <div className="max-w-3xl mx-auto px-6">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            {categories.map((c) => (
              <button key={c} onClick={() => setActiveCategory(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium font-body transition-colors ${activeCategory === c ? "bg-synapse-deep text-white" : "bg-synapse-linen text-synapse-slate hover:bg-border"}`}>
                {c}
              </button>
            ))}
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {filtered.map((faq, i) => (
              <motion.div key={faq.id || i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}>
                <AccordionItem value={faq.id || String(i)} className="bg-white rounded-2xl border border-border/50 shadow-sm px-6">
                  <AccordionTrigger className="text-left font-heading font-semibold text-synapse-deep hover:no-underline py-5 text-base">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-synapse-slate font-body pb-5 leading-relaxed text-sm">
                    {faq.answer}
                    {faq.category && (
                      <span className="inline-block mt-3 text-xs bg-synapse-linen text-synapse-slate px-3 py-1 rounded-full">{faq.category}</span>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>

          <div className="mt-12 text-center p-8 bg-synapse-linen rounded-2xl">
            <HelpCircle className="w-10 h-10 text-[#00D1FF] mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold text-synapse-deep">Vous n'avez pas trouvé votre réponse ?</h3>
            <p className="text-synapse-slate font-body text-sm mt-2 mb-5">Notre équipe est disponible pour répondre à toutes vos questions.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="tel:+237657751413" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-synapse-deep text-white rounded-full text-sm font-body font-medium">
                Appeler maintenant
              </a>
              <Link to="/contact" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-synapse-deep text-synapse-deep rounded-full text-sm font-body font-medium hover:bg-synapse-deep hover:text-white transition-colors">
                Envoyer un message
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}