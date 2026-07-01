import React, { useState, useEffect } from "react";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import GeoDefinitionBlock from "@/components/seo/GeoDefinitionBlock";
import useSEO from "@/hooks/useSEO";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, ChevronRight, ArrowRight, Stethoscope, Brain, Heart, Users, Activity, Bone, FlaskConical } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const deptMeta = {
  "Médecine Générale": { icon: Stethoscope, color: "bg-blue-50 text-blue-600", border: "border-blue-100" },
  "Neurologie Adulte": { icon: Brain, color: "bg-violet-50 text-violet-600", border: "border-violet-100" },
  "Neurologie Pédiatrique": { icon: Heart, color: "bg-pink-50 text-pink-600", border: "border-pink-100" },
  "Rééducation Adulte et Médecine Gériatrique": { icon: Users, color: "bg-emerald-50 text-emerald-600", border: "border-emerald-100" },
  "Rééducation Pédiatrique": { icon: Activity, color: "bg-amber-50 text-amber-600", border: "border-amber-100" },
  "Rééducation Ostéoarticulaire": { icon: Bone, color: "bg-teal-50 text-teal-600", border: "border-teal-100" },
  "Services Médico-Techniques": { icon: FlaskConical, color: "bg-cyan-50 text-cyan-600", border: "border-cyan-100" },
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDept, setActiveDept] = useState(null);

  useSEO({
    title: "Nos services médicaux — Neurologie & Rééducation",
    description: "Découvrez tous les services médicaux de l'INAREF : neurologie adulte et pédiatrique, rééducation fonctionnelle, kinésithérapie, orthophonie, ergothérapie et services médico-techniques à Yaoundé.",
    canonical: "/services",
  });

  useEffect(() => {
    base44.entities.MedicalService.list("order", 50).then((d) => { setServices(d); setLoading(false); });
  }, []);

  const departments = [...new Set(services.map((s) => s.department).filter(Boolean))];

  const filtered = services.filter((s) => {
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase()) || (s.description || "").toLowerCase().includes(search.toLowerCase());
    const matchDept = !activeDept || s.department === activeDept;
    return matchSearch && matchDept;
  });

  const grouped = departments.reduce((acc, dept) => {
    const deptServices = filtered.filter((s) => s.department === dept);
    if (deptServices.length > 0) acc[dept] = deptServices;
    return acc;
  }, {});

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "Services médicaux", url: "/services" }]} />

      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">Services</span>
        </div>
      </div>

      {/* Hero */}
      <PageBanner variant="services">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nos spécialités</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Nos services médicaux</h1>
          <p className="text-white/70 text-xl mt-6 max-w-2xl mx-auto font-body leading-relaxed">
            Une offre complète de soins neurologiques, de rééducation fonctionnelle et de services médico-techniques pour adultes, enfants et personnes âgées.
          </p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input
              placeholder="Rechercher un service..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12 font-body"
            />
          </div>
        </div>
      </PageBanner>

      {/* Dept filter */}
      <div className="border-b bg-white sticky top-16 lg:top-[76px] z-30">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
          <button onClick={() => setActiveDept(null)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${!activeDept ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>
            Tous
          </button>
          {departments.map((d) => {
            const meta = deptMeta[d] || {};
            const Icon = meta.icon || Stethoscope;
            return (
              <button key={d} onClick={() => setActiveDept(d === activeDept ? null : d)}
                className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeDept === d ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>
                <Icon className="w-3.5 h-3.5" /> {d}
              </button>
            );
          })}
        </div>
      </div>

      {/* Services */}
      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map((i) => <div key={i} className="bg-white rounded-2xl h-52 animate-pulse" />)}
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <div className="text-center py-20">
              <Stethoscope className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" />
              <p className="text-synapse-slate font-body text-lg">Aucun service trouvé.</p>
              {services.length === 0 && <p className="text-synapse-slate/60 font-body text-sm mt-1">Les services seront disponibles prochainement.</p>}
            </div>
          ) : (
            <div className="space-y-16">
              {Object.entries(grouped).map(([dept, deptServices]) => {
                const meta = deptMeta[dept] || { icon: Stethoscope, color: "bg-gray-50 text-gray-600", border: "border-gray-100" };
                const Icon = meta.icon;
                return (
                  <div key={dept}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-xl ${meta.color} flex items-center justify-center`} aria-hidden="true">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h2 className="font-heading text-2xl font-bold text-synapse-deep">{dept}</h2>
                    </div>
                    <GeoDefinitionBlock department={dept} />
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {deptServices.map((s, i) => (
                        <motion.div key={s.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}>
                          <Link to={`/services/${s.id}`} className={`group block bg-white rounded-2xl p-6 border ${meta.border} shadow-sm hover:shadow-lg transition-all h-full`}>
                            <div className={`w-10 h-10 rounded-xl ${meta.color} flex items-center justify-center mb-4`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <h3 className="font-heading font-semibold text-synapse-deep group-hover:text-[#00D1FF] transition-colors">{s.title}</h3>
                            {s.description && <p className="text-synapse-slate text-sm mt-2 leading-relaxed line-clamp-3 font-body">{s.description}</p>}
                            <span className="inline-flex items-center gap-1 text-[#00D1FF] text-xs font-medium mt-4 group-hover:gap-2 transition-all font-body">
                              En savoir plus <ArrowRight className="w-3 h-3" />
                            </span>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-synapse-deep text-center">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="font-heading text-2xl lg:text-3xl font-bold text-white">Vous avez besoin d'un avis spécialisé ?</h2>
          <p className="text-white/70 font-body mt-4">Prenez rendez-vous avec l'un de nos spécialistes. Notre équipe vous accompagne dès la première consultation.</p>
          <div className="flex gap-4 justify-center mt-8">
            <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#00D1FF] text-synapse-deep rounded-full font-semibold hover:bg-[#00D1FF]/90 transition-colors font-body">
              Prendre rendez-vous
            </Link>
            <a href="tel:+237657751413" className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/25 text-white rounded-full hover:bg-white/10 transition-colors font-body">
              Appeler le centre
            </a>
          </div>
        </div>
      </section>
    </>
  );
}