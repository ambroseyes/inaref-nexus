import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Brain, Heart, Baby, Activity, Stethoscope, Bone, ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const deptMeta = {
  "Médecine Générale": { icon: Stethoscope, color: "bg-blue-50 text-blue-600", slug: "medecine-generale" },
  "Neurologie Adulte": { icon: Brain, color: "bg-indigo-50 text-indigo-600", slug: "neurologie-adulte" },
  "Neurologie Pédiatrique": { icon: Baby, color: "bg-pink-50 text-pink-600", slug: "neurologie-pediatrique" },
  "Rééducation Adulte et Médecine Gériatrique": { icon: Activity, color: "bg-emerald-50 text-emerald-600", slug: "reeducation-adulte" },
  "Rééducation Pédiatrique": { icon: Heart, color: "bg-orange-50 text-orange-600", slug: "reeducation-pediatrique" },
  "Rééducation Ostéoarticulaire": { icon: Bone, color: "bg-purple-50 text-purple-600", slug: "reeducation-osteoarticulaire" },
  "Services Médico-Techniques": { icon: Activity, color: "bg-teal-50 text-teal-600", slug: "medico-techniques" },
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDept, setActiveDept] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dept = params.get("dept");
    if (dept) {
      const match = Object.entries(deptMeta).find(([, v]) => v.slug === dept);
      if (match) setActiveDept(match[0]);
    }
    base44.entities.MedicalService.list("order", 50).then((d) => { setServices(d); setLoading(false); });
  }, []);

  const departments = [...new Set(services.map((s) => s.department))];

  const filtered = services.filter((s) => {
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase()) || (s.description || "").toLowerCase().includes(search.toLowerCase());
    const matchDept = !activeDept || s.department === activeDept;
    return matchSearch && matchDept;
  });

  const grouped = {};
  filtered.forEach((s) => { if (!grouped[s.department]) grouped[s.department] = []; grouped[s.department].push(s); });

  return (
    <>
      {/* Hero */}
      <section className="bg-synapse-deep py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nos services</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Services médicaux</h1>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body">
            Découvrez l'ensemble de nos services de neurologie, rééducation et médecine spécialisée.
          </p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input placeholder="Rechercher un service..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12" />
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b bg-white sticky top-16 lg:top-20 z-30">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <button onClick={() => setActiveDept(null)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${!activeDept ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>
            Tous
          </button>
          {departments.map((dept) => (
            <button key={dept} onClick={() => setActiveDept(dept === activeDept ? null : dept)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeDept === dept ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>
              {dept}
            </button>
          ))}
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map((i) => <div key={i} className="bg-white rounded-2xl h-64 animate-pulse" />)}
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <div className="text-center py-20">
              <p className="text-synapse-slate text-lg font-body">Aucun service trouvé.</p>
            </div>
          ) : (
            Object.entries(grouped).map(([dept, items]) => {
              const meta = deptMeta[dept] || { icon: Stethoscope, color: "bg-gray-50 text-gray-600" };
              const Icon = meta.icon;
              return (
                <div key={dept} className="mb-16 last:mb-0">
                  <div className="flex items-center gap-3 mb-8">
                    <div className={`w-10 h-10 rounded-xl ${meta.color} flex items-center justify-center`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="font-heading text-2xl font-bold text-synapse-deep">{dept}</h2>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((service, i) => (
                      <motion.div key={service.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/services/${service.id}`} className="group block bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 h-full border border-transparent hover:border-[#00D1FF]/20">
                          <h3 className="font-heading text-lg font-semibold text-synapse-deep group-hover:text-[#00D1FF] transition-colors">{service.title}</h3>
                          <p className="text-synapse-slate text-sm mt-3 leading-relaxed line-clamp-3 font-body">{service.description}</p>
                          <span className="inline-flex items-center gap-1 text-[#00D1FF] text-sm font-medium mt-5 group-hover:gap-2 transition-all font-body">
                            Détails <ArrowRight className="w-4 h-4" />
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </>
  );
}