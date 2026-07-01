import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, BookOpen, ArrowRight, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";

const medicalTopics = [
  { title: "Accident Vasculaire Cérébral (AVC)", desc: "L'AVC survient lorsqu'un vaisseau sanguin du cerveau est obstrué ou se rompt. Il constitue l'une des principales causes de handicap. La rééducation précoce et intensive est essentielle pour récupérer les fonctions perdues.", category: "Neurologie" },
  { title: "Maladie d'Alzheimer", desc: "Maladie neurodégénérative progressive affectant la mémoire et les fonctions cognitives. La prise en charge multidisciplinaire incluant stimulation cognitive, ergothérapie et accompagnement nutritionnel peut ralentir la progression.", category: "Neurologie" },
  { title: "Maladie de Parkinson", desc: "Trouble du mouvement causé par la dégénérescence de neurones dopaminergiques. La rééducation fonctionnelle, associée au traitement médicamenteux, améliore significativement la qualité de vie des patients.", category: "Neurologie" },
  { title: "Dystrophie musculaire de Duchenne", desc: "Maladie musculaire congénitale héréditaire touchant principalement les garçons. La rééducation pluridisciplinaire — kinésithérapie, ergothérapie, activité physique adaptée, orthophonie — permet de maintenir les capacités du patient.", category: "Pédiatrie" },
  { title: "Sclérose latérale amyotrophique (SLA)", desc: "Maladie neurodégénérative affectant les motoneurones. La prise en charge associe neurologie, rééducation fonctionnelle et accompagnement pour maintenir l'autonomie le plus longtemps possible.", category: "Neurologie" },
  { title: "Syndrome de Guillain-Barré", desc: "Neuropathie inflammatoire aiguë provoquant une faiblesse musculaire progressive. La rééducation fonctionnelle intensive est cruciale pendant et après la phase aiguë pour une récupération optimale.", category: "Neurologie" },
  { title: "Traumatismes crâniens", desc: "Les traumatismes crâniens peuvent entraîner des déficits moteurs, cognitifs et comportementaux. La réhabilitation pluridisciplinaire précoce est déterminante pour la récupération fonctionnelle.", category: "Rééducation" },
  { title: "Kinésithérapie", desc: "Discipline thérapeutique utilisant le mouvement et les techniques manuelles pour restaurer la mobilité, soulager la douleur et améliorer la fonction physique. Essentielle dans la rééducation neurologique et ostéoarticulaire.", category: "Rééducation" },
];

export default function KnowledgeCenter() {
  const [faqs, setFaqs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.FAQ.list("order", 50).then((d) => { setFaqs(d); setLoading(false); });
  }, []);

  const filteredTopics = medicalTopics.filter((t) =>
    !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFaqs = faqs.filter((f) =>
    !search || f.question.toLowerCase().includes(search.toLowerCase()) || f.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <section className="bg-synapse-deep py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Ressources</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Centre de Connaissances</h1>
          <p className="text-white/70 text-lg mt-6 font-body">Informations médicales fiables sur les pathologies neurologiques et la rééducation fonctionnelle.</p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input placeholder="Rechercher une pathologie, un traitement..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12" />
          </div>
        </div>
      </section>

      {/* Medical Topics */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-10">
            <BookOpen className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">Pathologies & Traitements</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {filteredTopics.map((topic, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="bg-white rounded-2xl p-8 border border-border/50 shadow-sm">
                <span className="text-xs bg-[#00D1FF]/10 text-[#00D1FF] px-3 py-1 rounded-full font-medium font-body">{topic.category}</span>
                <h3 className="font-heading text-xl font-semibold text-synapse-deep mt-4">{topic.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{topic.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-10">
            <HelpCircle className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-synapse-deep">Questions fréquentes</h2>
          </div>
          {loading ? (
            <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="bg-white rounded-xl h-16 animate-pulse" />)}</div>
          ) : filteredFaqs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-synapse-slate font-body">Les questions fréquentes seront bientôt disponibles.</p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="space-y-3">
              {filteredFaqs.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id} className="bg-white rounded-xl border-none shadow-sm px-6">
                  <AccordionTrigger className="text-left font-heading font-semibold text-synapse-deep hover:no-underline py-5">{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-synapse-slate font-body pb-5 leading-relaxed">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </section>
    </>
  );
}