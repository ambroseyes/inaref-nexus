import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, BookOpen, HelpCircle, Brain, Activity, ChevronRight, ArrowRight } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const medicalTopics = [
  {
    id: "avc", title: "AVC — Accident Vasculaire Cérébral", category: "Neurologie",
    short: "Obstruction ou rupture d'un vaisseau cérébral entraînant une urgence neurologique.",
    content: "L'AVC survient lorsqu'un vaisseau sanguin du cerveau est obstrué (AVC ischémique, 85% des cas) ou se rompt (AVC hémorragique). Il prive les neurones d'oxygène, causant leur mort rapide. La règle FAST : Visage affaissé, Bras faible, Speech trouble, Temps — appelez les secours immédiatement. La rééducation précoce et intensive est essentielle pour récupérer les fonctions perdues.",
    tags: ["urgence", "hémiplégie", "aphasie", "rééducation"],
  },
  {
    id: "alzheimer", title: "Maladie d'Alzheimer", category: "Neurologie",
    short: "Maladie neurodégénérative progressive affectant la mémoire et les fonctions cognitives.",
    content: "La maladie d'Alzheimer représente 60-80% des cas de démence. Elle se caractérise par l'accumulation de plaques amyloïdes et de dégénérescences neurofibrillaires. Les signes : pertes de mémoire répétées, difficultés au quotidien, changements de personnalité. Prise en charge : stimulation cognitive, ergothérapie, suivi nutritionnel, accompagnement familial.",
    tags: ["démence", "mémoire", "personnes âgées", "cognition"],
  },
  {
    id: "parkinson", title: "Maladie de Parkinson", category: "Neurologie",
    short: "Trouble du mouvement causé par la dégénérescence des neurones dopaminergiques.",
    content: "La maladie de Parkinson est une maladie neurodégénérative chronique caractérisée par des tremblements au repos, une rigidité musculaire, une lenteur des mouvements (bradykinésie) et des troubles de l'équilibre. La rééducation fonctionnelle — kinésithérapie, ergothérapie, orthophonie — associée au traitement médicamenteux, améliore significativement la qualité de vie.",
    tags: ["tremblements", "rigidité", "neuromodulation", "dopamine"],
  },
  {
    id: "duchenne", title: "Dystrophie musculaire de Duchenne", category: "Pédiatrie",
    short: "Maladie musculaire héréditaire touchant les garçons, à évolution progressive.",
    content: "La Dystrophie musculaire de Duchenne est l'une des maladies musculaires congénitales les plus fréquentes. Transmission héréditaire lié à l'X, touchant quasi essentiellement les garçons. Premiers signes : marche sur la pointe des pieds, hypertrophie des mollets (3-6 ans). À ce jour, aucun traitement curatif. La rééducation pluridisciplinaire (kinésithérapie, ergothérapie, orthophonie) maintient les capacités du patient.",
    tags: ["maladies rares", "hérédité", "rééducation", "pédiatrie"],
  },
  {
    id: "sla", title: "Sclérose Latérale Amyotrophique (SLA)", category: "Neurologie",
    short: "Maladie neurodégénérative des motoneurones entraînant une paralysie progressive.",
    content: "La SLA (ou maladie de Lou Gehrig) est une maladie neurodégénérative qui détruit progressivement les motoneurones. Elle entraîne une faiblesse musculaire progressive, des fasciculations, et finalement une paralysie. La prise en charge associe neurologie, rééducation fonctionnelle, kinésithérapie respiratoire, orthophonie et accompagnement psychologique.",
    tags: ["motoneurones", "paralysie", "respiratoire", "soins palliatifs"],
  },
  {
    id: "guillain-barre", title: "Syndrome de Guillain-Barré", category: "Neurologie",
    short: "Neuropathie inflammatoire aiguë provoquant une faiblesse musculaire ascendante.",
    content: "Le syndrome de Guillain-Barré est une neuropathie auto-immune aiguë caractérisée par une faiblesse musculaire d'installation rapide, débutant aux membres inférieurs et remontant vers le haut. Il peut mettre en jeu le pronostic vital si les muscles respiratoires sont atteints. La récupération est généralement possible avec une rééducation fonctionnelle intensive.",
    tags: ["auto-immune", "neuropathie", "urgence", "récupération"],
  },
  {
    id: "paralysie-cerebrale", title: "Paralysie Cérébrale", category: "Pédiatrie",
    short: "Ensemble de troubles du mouvement et de la posture dus à des lésions cérébrales précoces.",
    content: "La paralysie cérébrale regroupe des troubles du développement du mouvement attribuables à des lésions cérébrales survenues pendant la grossesse, à la naissance ou dans les premières années. Elle se manifeste par des difficultés motrices, parfois associées à des troubles cognitifs, sensoriels ou épileptiques. La prise en charge pluridisciplinaire précoce est determinante.",
    tags: ["pédiatrie", "motricité", "spasticité", "développement"],
  },
  {
    id: "kinesiotherapie", title: "Kinésithérapie neurologique", category: "Thérapie",
    short: "Rééducation motrice spécialisée pour les pathologies du système nerveux.",
    content: "La kinésithérapie neurologique utilise des techniques spécifiques pour rééduquer les patients après une atteinte du système nerveux (AVC, traumatisme crânien, SLA, Parkinson). Elle vise à restaurer ou compenser les fonctions motrices perdues, améliorer l'équilibre et prévenir les complications (contractures, escarres, déformations).",
    tags: ["rééducation", "motricité", "équilibre", "autonomie"],
  },
  {
    id: "ergotherapie", title: "Ergothérapie", category: "Thérapie",
    short: "Thérapie visant à restaurer l'autonomie dans les activités de la vie quotidienne.",
    content: "L'ergothérapie est une profession de santé qui aide les personnes à retrouver leur autonomie dans les activités de la vie quotidienne suite à un handicap, une maladie ou un accident. L'ergothérapeute analyse les difficultés fonctionnelles, propose des adaptations de l'environnement et enseigne de nouvelles stratégies pour accomplir les activités du quotidien.",
    tags: ["autonomie", "vie quotidienne", "adaptation", "handicap"],
  },
  {
    id: "orthophonie", title: "Orthophonie", category: "Thérapie",
    short: "Rééducation des troubles du langage, de la parole, de la voix et de la déglutition.",
    content: "L'orthophonie prend en charge les troubles de la communication chez l'enfant (retard de langage, bégaiement, troubles du spectre autistique) et chez l'adulte (aphasie post-AVC, dysphonie, troubles de la déglutition). Le bilan orthophonique permet d'identifier les difficultés et d'établir un programme de rééducation personnalisé.",
    tags: ["langage", "aphasie", "déglutition", "communication"],
  },
  {
    id: "neuromodulation", title: "Neuromodulation", category: "Technique",
    short: "Technique thérapeutique utilisant la stimulation électrique ou magnétique du système nerveux.",
    content: "La neuromodulation regroupe plusieurs techniques qui utilisent des stimulations électriques ou magnétiques pour modifier l'activité du système nerveux. Ces approches peuvent être utilisées pour traiter des douleurs chroniques, certaines formes d'épilepsie, la dépression résistante ou les troubles du mouvement. L'INAREF dispose d'équipements de neuromodulation modernes.",
    tags: ["stimulation cérébrale", "douleur chronique", "innovation", "TMS"],
  },
  {
    id: "psychomotricite", title: "Psychomotricité", category: "Thérapie",
    short: "Thérapie par le corps et le mouvement pour enfants et adultes.",
    content: "La psychomotricité est une thérapie qui travaille sur la relation entre le corps, les émotions et la cognition. Chez l'enfant, elle est indiquée pour les troubles du développement, les difficultés d'attention, les troubles du comportement ou la maladresse. Chez l'adulte, elle accompagne les personnes âgées, les patients neurologiques et les personnes en situation de handicap.",
    tags: ["développement", "tonus", "coordination", "enfants"],
  },
];

const categories = ["Tous", "Neurologie", "Pédiatrie", "Thérapie", "Technique"];

export default function KnowledgeCenter() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [expanded, setExpanded] = useState(null);

  const filtered = medicalTopics.filter((t) => {
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.short.toLowerCase().includes(search.toLowerCase()) || t.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
    const matchCat = activeCategory === "Tous" || t.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <>
      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">Centre de Connaissances</span>
        </div>
      </div>

      {/* Hero */}
      <PageBanner variant="knowledge">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Ressources médicales</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Centre de Connaissances</h1>
          <p className="text-white/70 text-xl mt-6 max-w-2xl mx-auto font-body leading-relaxed">
            Informations médicales fiables et accessibles sur les pathologies neurologiques, les thérapies de rééducation et les soins spécialisés.
          </p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input
              placeholder="Rechercher une pathologie, une thérapie..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12 font-body"
            />
          </div>
        </div>
      </PageBanner>

      {/* Category filter */}
      <div className="border-b bg-white sticky top-16 lg:top-[76px] z-30">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
          {categories.map((c) => (
            <button key={c} onClick={() => setActiveCategory(c)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeCategory === c ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Topics */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-10">
            <BookOpen className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">
              Pathologies & Thérapies
            </h2>
            <span className="text-synapse-slate text-sm font-body">({filtered.length} article{filtered.length > 1 ? "s" : ""})</span>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Brain className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" />
              <p className="text-synapse-slate font-body">Aucun résultat pour votre recherche.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((topic, i) => (
                <motion.div key={topic.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}>
                  <div className={`bg-white rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-all h-full overflow-hidden ${expanded === topic.id ? "ring-2 ring-[#00D1FF]/30" : ""}`}>
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="text-xs bg-[#00D1FF]/10 text-[#00D1FF] px-3 py-1 rounded-full font-body font-medium shrink-0">{topic.category}</span>
                      </div>
                      <h3 className="font-heading text-lg font-semibold text-synapse-deep">{topic.title}</h3>
                      <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{topic.short}</p>

                      {expanded === topic.id && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 pt-4 border-t border-border/50">
                          <p className="text-synapse-slate text-sm leading-relaxed font-body">{topic.content}</p>
                          <div className="flex flex-wrap gap-1.5 mt-4">
                            {topic.tags.map((tag) => (
                              <span key={tag} className="text-xs bg-synapse-linen text-synapse-slate px-2 py-0.5 rounded-full font-body">{tag}</span>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      <button onClick={() => setExpanded(expanded === topic.id ? null : topic.id)}
                        className="flex items-center gap-1 text-[#00D1FF] text-xs font-medium mt-4 hover:gap-2 transition-all font-body">
                        {expanded === topic.id ? "Réduire" : "En savoir plus"}
                        <ArrowRight className={`w-3 h-3 transition-transform ${expanded === topic.id ? "rotate-90" : ""}`} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA to FAQ */}
      <section className="py-16 bg-synapse-linen">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <HelpCircle className="w-12 h-12 text-[#00D1FF] mx-auto mb-5" />
          <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">Des questions sur votre situation ?</h2>
          <p className="text-synapse-slate font-body mt-4 max-w-xl mx-auto">Consultez notre FAQ ou contactez directement notre équipe médicale pour un avis spécialisé personnalisé.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link to="/faq" className="inline-flex items-center gap-2 px-6 py-3 bg-synapse-deep text-white rounded-full font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
              Voir la FAQ <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-6 py-3 border border-synapse-deep text-synapse-deep rounded-full font-body font-semibold hover:bg-synapse-deep hover:text-white transition-colors">
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}