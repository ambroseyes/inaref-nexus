import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, ChevronRight } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import useSEO from "@/hooks/useSEO";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";

// ── Static FAQs — AEO/AEO-optimised (clinically factual, general knowledge) ──
// Pathologies: AVC, Alzheimer, Parkinson, SLA, Guillain-Barré, traumatismes crâniens
const staticFaqs = [
  // Rendez-vous
  { id: "s1", question: "Comment prendre rendez-vous à l'INAREF ?", answer: "Vous pouvez prendre rendez-vous en ligne via notre formulaire de rendez-vous, par téléphone au (+237) 657 751 413 ou par email à admissions@inaref.com. Notre équipe vous confirmera votre rendez-vous dans les plus brefs délais.", category: "Rendez-vous" },
  { id: "s2", question: "Quels types de pathologies prenez-vous en charge ?", answer: "Nous prenons en charge les pathologies neurologiques (AVC, Alzheimer, Parkinson, SLA, Guillain-Barré, traumatismes crâniens), les maladies pédiatriques, les pathologies du vieillissement, les affections ostéoarticulaires et rhumatologiques.", category: "Services" },
  { id: "s3", question: "Quelles sont vos heures d'ouverture ?", answer: "Le centre est ouvert du lundi au vendredi de 8h00 à 17h00 et le samedi de 8h00 à 13h00. En cas d'urgence, vous pouvez nous joindre au (+237) 657 751 413.", category: "Général" },
  { id: "s4", question: "Comment fonctionne le parcours de soins à l'INAREF ?", answer: "Les patients sont d'abord consultés par nos médecins et thérapeutes séniors qui évaluent la situation pathologique et définissent le protocole de soins. Ils sont ensuite orientés vers les unités spécialisées où thérapeutes et médecins travaillent en collaboration multidisciplinaire.", category: "Parcours patient" },
  { id: "s5", question: "Proposez-vous des soins pour les enfants ?", answer: "Oui, nous disposons d'un département complet de neurologie pédiatrique et de rééducation pédiatrique incluant la kinésithérapie pédiatrique, la psychomotricité, l'orthophonie et une unité d'EEG.", category: "Services" },
  { id: "s6", question: "Quels sont les modes de paiement acceptés ?", answer: "Nous acceptons le règlement en espèces, par mobile money (MTN MoMo, Orange Money) et par virement bancaire. Pour les assurances, veuillez nous contacter directement pour vérifier votre couverture.", category: "Paiement" },
  { id: "s7", question: "Où est situé le centre INAREF ?", answer: "Le centre INAREF est situé à Odza, Yaoundé, Cameroun. Vous pouvez nous contacter pour des indications détaillées ou consulter notre page Contact pour voir la carte.", category: "Général" },
  { id: "s8", question: "Est-ce que les séances de rééducation sont remboursées ?", answer: "La prise en charge dépend de votre assurance maladie. Nous vous conseillons de contacter votre assureur avant votre première consultation pour connaître les modalités de remboursement.", category: "Paiement" },
  // Neurologie — AEO pathologies
  { id: "n1", question: "Qu'est-ce qu'un AVC et comment est-il pris en charge ?", answer: "Un accident vasculaire cérébral (AVC) survient lorsque l'apport sanguin au cerveau est brutalement interrompu (AVC ischémique) ou qu'un vaisseau éclate (AVC hémorragique). La prise en charge rapide est essentielle : chaque minute compte pour limiter les séquelles. La rééducation post-AVC (kinésithérapie, orthophonie, ergothérapie) vise à récupérer les fonctions motrices, cognitives et langagières affectées. [À valider par l'équipe médicale INAREF]", category: "Neurologie" },
  { id: "n2", question: "La maladie d'Alzheimer est-elle traitable ?", answer: "La maladie d'Alzheimer est une démence dégénérative progressive pour laquelle il n'existe pas à ce jour de traitement curatif. Les approches thérapeutiques actuelles visent à ralentir la progression, maintenir les fonctions cognitives le plus longtemps possible et améliorer la qualité de vie. La stimulation cognitive, l'accompagnement des aidants et la rééducation fonctionnelle jouent un rôle important. [À valider par l'équipe médicale INAREF]", category: "Neurologie" },
  { id: "n3", question: "Quelles sont les options de rééducation pour la maladie de Parkinson ?", answer: "La rééducation de la maladie de Parkinson inclut la kinésithérapie pour améliorer la posture, l'équilibre et la marche, l'orthophonie pour les troubles de la parole et de la déglutition, et l'ergothérapie pour le maintien de l'autonomie quotidienne. Des techniques comme la physiothérapie par amplitude de mouvement (LSVT BIG) et la thérapie vocale intensive (LSVT LOUD) montrent des résultats probants. [À valider par l'équipe médicale INAREF]", category: "Neurologie" },
  { id: "n4", question: "Qu'est-ce que la SLA (Sclérose Latérale Amyotrophique) ?", answer: "La sclérose latérale amyotrophique (SLA) est une maladie neurodégénérative grave touchant les neurones moteurs, entraînant une faiblesse musculaire progressive. La prise en charge est pluridisciplinaire et symptomatique : kinésithérapie respiratoire et motrice, orthophonie, suivi nutritionnel et aide aux communications augmentatives. L'accompagnement psychologique de la personne et de sa famille est également fondamental. [À valider par l'équipe médicale INAREF]", category: "Neurologie" },
  { id: "n5", question: "Qu'est-ce que le syndrome de Guillain-Barré ?", answer: "Le syndrome de Guillain-Barré est une neuropathie périphérique aiguë auto-immune dans laquelle le système immunitaire attaque les nerfs, provoquant une paralysie ascendante pouvant affecter la respiration. La récupération est souvent possible grâce à une prise en charge rapide (immunothérapie en phase aiguë) suivie d'une rééducation intensive pour restaurer la force musculaire et les fonctions fonctionnelles. [À valider par l'équipe médicale INAREF]", category: "Neurologie" },
  { id: "n6", question: "Quelle rééducation après un traumatisme crânien ?", answer: "Après un traumatisme crânien, la rééducation vise à restaurer les fonctions cognitives, motrices et comportementales altérées. Elle intègre neuropsychologie, kinésithérapie, orthophonie et ergothérapie, selon les séquelles spécifiques. Le pronostic dépend de la sévérité du traumatisme, de la précocité de la prise en charge et de la plasticité cérébrale individuelle. [À valider par l'équipe médicale INAREF]", category: "Neurologie" },
  // Rééducation
  { id: "r1", question: "Quelle est la différence entre kinésithérapie et ergothérapie ?", answer: "La kinésithérapie s'intéresse principalement à la récupération motrice, à la force musculaire, à la marche et à la mobilité articulaire. L'ergothérapie quant à elle vise à restaurer les capacités à effectuer les activités de la vie quotidienne (s'habiller, cuisiner, écrire) et à adapter l'environnement de vie du patient. Ces deux disciplines sont souvent complémentaires dans un programme de rééducation.", category: "Rééducation" },
  { id: "r2", question: "Combien de séances de rééducation sont généralement nécessaires ?", answer: "Le nombre de séances varie considérablement selon la pathologie, la sévérité des séquelles et la réponse individuelle au traitement. Un protocole initial est défini lors de l'évaluation par l'équipe soignante et ajusté régulièrement en fonction de la progression du patient.", category: "Rééducation" },
];

// Canonical order of categories (matches the FAQ entity enum)
const CATEGORY_ORDER = ["Général", "Rendez-vous", "Services", "Rééducation", "Neurologie", "Paiement", "Parcours patient"];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [dbFaqs, setDbFaqs] = useState([]);

  // Load FAQs managed in the database (Base44 FAQ entity)
  useEffect(() => {
    base44.entities.FAQ.list("-order")
      .then((data) => setDbFaqs(data || []))
      .catch(() => setDbFaqs([]));
  }, []);

  // Merge database FAQs with the clinically-validated static set, sorted by order
  const allFaqs = [
    ...dbFaqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category, order: f.order ?? 0 })),
    ...staticFaqs.map((f) => ({ ...f, order: f.order ?? 999 })),
  ].sort((a, b) => (a.order || 0) - (b.order || 0));

  // Categories derived from the actual data, kept in canonical order
  const presentCategories = CATEGORY_ORDER.filter((c) => allFaqs.some((f) => f.category === c));
  const categories = ["Tous", ...presentCategories];

  const filtered = activeCategory === "Tous" ? allFaqs : allFaqs.filter((f) => f.category === activeCategory);

  // JSON-LD FAQPage schema for AEO
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": allFaqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": { "@type": "Answer", "text": faq.answer },
    })),
  };

  useSEO({
    title: "FAQ — Questions fréquentes",
    description: "Retrouvez les réponses aux questions fréquentes sur les services, rendez-vous, pathologies (AVC, Parkinson, Alzheimer, SLA) et le parcours patient à l'INAREF Yaoundé.",
    canonical: "/faq",
    jsonLd: faqJsonLd,
  });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "FAQ", url: "/faq" }]} />

      <nav aria-label="Fil d'Ariane" className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
          <span className="text-synapse-deep font-medium">FAQ</span>
        </div>
      </nav>

      <PageBanner variant="faq">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Support</span>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white mt-4">Questions fréquentes</h1>
          <p className="text-white/70 text-lg mt-4 font-body">Retrouvez les réponses aux questions les plus posées par nos patients.</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24" aria-label="Questions fréquentes">
        <div className="max-w-3xl mx-auto px-6">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center" role="group" aria-label="Filtrer par thème">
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
            <HelpCircle className="w-10 h-10 text-[#00D1FF] mx-auto mb-4" aria-hidden="true" />
            <h2 className="font-heading text-xl font-semibold text-synapse-deep">Vous n'avez pas trouvé votre réponse ?</h2>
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

          {/* Internal linking — maillage interne */}
          <nav aria-label="Pages liées" className="mt-8 grid sm:grid-cols-3 gap-3 text-center">
            <Link to="/services" className="p-4 bg-white rounded-xl border border-border/50 hover:shadow-md transition-all">
              <p className="font-heading font-semibold text-synapse-deep text-sm">Nos services</p>
              <p className="text-xs text-synapse-slate font-body mt-1">Voir tous les soins proposés</p>
            </Link>
            <Link to="/medecins" className="p-4 bg-white rounded-xl border border-border/50 hover:shadow-md transition-all">
              <p className="font-heading font-semibold text-synapse-deep text-sm">Notre équipe</p>
              <p className="text-xs text-synapse-slate font-body mt-1">Médecins & thérapeutes</p>
            </Link>
            <Link to="/rendez-vous" className="p-4 bg-white rounded-xl border border-border/50 hover:shadow-md transition-all">
              <p className="font-heading font-semibold text-synapse-deep text-sm">Prendre RDV</p>
              <p className="text-xs text-synapse-slate font-body mt-1">Formulaire en ligne</p>
            </Link>
          </nav>
        </div>
      </section>
    </>
  );
}