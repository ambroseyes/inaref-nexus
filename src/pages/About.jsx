import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle, ChevronRight, ArrowRight, Users, Award, BookOpen, Microscope, Monitor, Activity, Building } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import PhotoGallery from "@/components/medicalcenter/PhotoGallery";
import ContactMap from "@/components/about/ContactMap";

const BANNER = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";
const IMG1 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124824.jpg";
const IMG2 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123426.jpg";
const IMG3 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_125057.jpg";
const IMG4 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123908.jpg";

const values = [
  { icon: Users, title: "Approche pluridisciplinaire", desc: "Neurologues, médecins rééducateurs et thérapeutes paramédicaux travaillent en étroite collaboration pour une prise en charge globale." },
  { icon: Award, title: "Excellence clinique", desc: "Nous intégrons les techniques et technologies avancées qui ont fait leurs preuves à l'échelle mondiale dans la prise en charge de nos patients." },
  { icon: BookOpen, title: "Éducation & Formation", desc: "L'INAREF s'engage dans la formation continue des professionnels de santé et dans la sensibilisation du grand public aux maladies neurologiques." },
  { icon: Microscope, title: "Innovation & Recherche", desc: "Nous suivons les avancées de la recherche en neurosciences pour intégrer les meilleures pratiques dans nos protocoles de soins." },
];

const facilities = [
  { icon: Microscope, title: "Laboratoire d'Analyse Médicale", desc: "Analyses biologiques spécialisées pour le diagnostic et le suivi des pathologies neurologiques et musculaires." },
  { icon: Monitor, title: "Imagerie Médicale", desc: "Équipements d'imagerie pour le diagnostic précis des pathologies cérébrales, médullaires et ostéoarticulaires." },
  { icon: Activity, title: "Neurophysiologie & EEG", desc: "Unité d'électroencéphalographie pour l'exploration fonctionnelle du système nerveux et le diagnostic des épilepsies." },
  { icon: Building, title: "Salles de Rééducation", desc: "Espaces équipés et adaptés pour la kinésithérapie, l'ergothérapie, la psychomotricité et la mécanothérapie." },
];

export default function About() {
  useSEO({
    title: "L'Institution — À propos & Centre médical",
    description: "L'INAREF, Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle à Yaoundé : notre mission, notre vision, notre centre médical spécialisé et nos infrastructures.",
    canonical: "/a-propos",
  });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "L'institution", url: "/a-propos" }]} />

      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
          <span className="text-synapse-deep font-medium">L'institution</span>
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
            <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4 leading-tight">L'Institution INAREF</h1>
            <p className="text-white/70 text-xl mt-6 leading-relaxed font-body">
              Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle — un centre d'excellence dédié à la prise en charge des pathologies neurologiques et du handicap, à Odza, Yaoundé.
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

      {/* Préambule */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Préambule</span>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3 leading-tight">
                Un défi de santé publique majeur en Afrique subsaharienne
              </h2>
              <div className="mt-6 space-y-4 text-synapse-slate font-body leading-relaxed">
                <p>
                  L'institut de neurosciences appliquées et de rééducation fonctionnelle propose une approche originale en regroupant sur un même site un centre de prise en charge spécialisé dans la prévention et la prise en charge du handicap et un institut de formation aux sciences de la rééducation fonctionnelle, aux neurosciences rééducatives et aux sciences du vieillissement.
                </p>
                <p>
                  L'évolution des sociétés au Cameroun et en Afrique subsaharienne est marquée par la recrudescence de pathologies neurologiques, de troubles liés au vieillissement et d'autres pathologies handicapantes qui impactent profondément le quotidien de nos sociétés.
                </p>
                <p>
                  C'est pour répondre à ce besoin pressant que l'INAREF a été fondé : apporter une réponse clinique spécialisée, moderne et humaine aux patients et à leurs familles.
                </p>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
              <img src={IMG1} alt="Centre INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg" />
              <img src={IMG2} alt="Équipe INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg mt-8" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Notre centre médical */}
      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4 order-2 lg:order-1">
              <img src={IMG3} alt="Neurologie INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg" />
              <img src={IMG4} alt="Rééducation INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg mt-8" />
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-1 lg:order-2">
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre centre médical</span>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">Une prise en charge spécialisée et pluridisciplinaire</h2>
              <div className="mt-6 space-y-4 text-synapse-slate font-body leading-relaxed">
                <p>
                  Notre centre est spécialisé dans la prise en charge des pathologies infantiles, adultes et des personnes âgées nécessitant des soins spécialisés, de rééducation, de réadaptation et de réinsertion socio-professionnelle. Notre expertise est particulièrement orientée vers la prise en charge des maladies neurologiques et de leurs conséquences handicapantes telles que les <strong className="text-synapse-deep">AVC, la maladie d'Alzheimer, la maladie de Parkinson, la sclérose latérale amyotrophique (SLA), le syndrome de Guillain-Barré</strong>, les traumatismes crâniens ou vertébro-médullaires.
                </p>
                <p>
                  Nos autres axes de travail concernent le handicap lié aux pathologies du vieillissement, ostéoarticulaires et rhumatologiques, ainsi que les problématiques liées à l'alimentation, à l'hygiène de vie et aux activités physiques adaptées.
                </p>
              </div>
              <div className="mt-6 space-y-2.5">
                {["Prise en charge neurologique adulte et pédiatrique", "Rééducation fonctionnelle pluridisciplinaire", "Réadaptation et réinsertion socio-professionnelle", "Services médico-techniques spécialisés"].map((item) => (
                  <div key={item} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                    <span className="text-synapse-slate font-body text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Méthodologie */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Méthodologie</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">Notre approche de soins</h2>
            <p className="text-synapse-slate text-lg mt-4 font-body leading-relaxed">
              Notre particularité est de regrouper sur un même site neurologues, médecins rééducateurs et autres médecins spécialistes, travaillant en étroite collaboration avec des thérapeutes paramédicaux. L'approche est essentiellement multidisciplinaire.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-white border border-border/50 rounded-2xl p-7 shadow-sm hover:shadow-md transition-all">
                <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center mb-5">
                  <val.icon className="w-6 h-6 text-[#00D1FF]" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{val.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Galerie photo */}
      <PhotoGallery />

      {/* Services médico-techniques */}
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

      {/* Mission & Vision */}
      <section className="py-16 lg:py-24 bg-synapse-deep text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre mission</span>
              <h2 className="font-heading text-3xl font-bold text-white mt-3">Transformer des vies par la rééducation</h2>
              <p className="text-white/70 mt-5 leading-relaxed font-body">
                L'INAREF a pour mission d'offrir à chaque patient une prise en charge spécialisée de qualité, en combinant l'expertise médicale, les techniques de rééducation les plus avancées et une approche humaine centrée sur l'autonomie du patient.
              </p>
              <p className="text-white/70 mt-4 leading-relaxed font-body">
                Nous voulons être le centre de référence en Afrique Centrale pour la prise en charge des maladies neurologiques et le handicap fonctionnel, contribuant ainsi à améliorer la qualité de vie de milliers de patients.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre vision</span>
              <h2 className="font-heading text-3xl font-bold text-white mt-3">Le premier centre neurologique de référence d'Afrique Centrale</h2>
              <p className="text-white/70 mt-5 leading-relaxed font-body">
                Notre vision est de devenir l'institution de référence en neurosciences appliquées et rééducation fonctionnelle en Afrique subsaharienne, reconnue pour la qualité de ses soins, l'excellence de sa recherche et l'impact social de son action.
              </p>
              <Link to="/rendez-vous" className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-[#00D1FF] text-synapse-deep rounded-full font-semibold hover:bg-[#00D1FF]/90 transition-colors font-body">
                Prendre rendez-vous <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact & Map */}
      <ContactMap />
    </>
  );
}