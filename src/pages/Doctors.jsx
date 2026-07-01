import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, Calendar, ArrowRight, User, Award, GraduationCap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import PageBanner from "@/components/layout/PageBanner";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDept, setActiveDept] = useState(null);

  useEffect(() => {
    base44.entities.Doctor.list("order", 50).then((d) => { setDoctors(d); setLoading(false); });
  }, []);

  const departments = [...new Set(doctors.map((d) => d.department).filter(Boolean))];

  const filtered = doctors.filter((d) => {
    const matchSearch = !search || d.full_name.toLowerCase().includes(search.toLowerCase()) || (d.specialty || "").toLowerCase().includes(search.toLowerCase());
    const matchDept = !activeDept || d.department === activeDept;
    return matchSearch && matchDept;
  });

  return (
    <>
      <PageBanner variant="doctors">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Notre équipe</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Nos médecins & thérapeutes</h1>
          <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body">
            Une équipe pluridisciplinaire de spécialistes dédiés à votre santé.
          </p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input placeholder="Rechercher un médecin ou spécialité..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full pl-12 h-12" />
          </div>
        </div>
      </PageBanner>

      {departments.length > 0 && (
        <section className="border-b bg-white sticky top-16 lg:top-20 z-30">
          <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
            <button onClick={() => setActiveDept(null)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${!activeDept ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>Tous</button>
            {departments.map((d) => (
              <button key={d} onClick={() => setActiveDept(d === activeDept ? null : d)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeDept === d ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`}>{d}</button>
            ))}
          </div>
        </section>
      )}

      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map((i) => <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <User className="w-16 h-16 text-synapse-slate/30 mx-auto mb-4" />
              <p className="text-synapse-slate text-lg font-body">Aucun médecin trouvé.</p>
              <p className="text-synapse-slate/70 text-sm mt-1 font-body">L'équipe médicale sera bientôt présentée.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((doc, i) => (
                <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all h-full">
                    <div className="aspect-square bg-synapse-linen flex items-center justify-center overflow-hidden">
                      {doc.photo_url ? (
                        <img src={doc.photo_url} alt={doc.full_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <User className="w-20 h-20 text-synapse-slate/20" />
                      )}
                    </div>
                    <div className="p-6">
                      <p className="text-[#00D1FF] text-xs font-semibold uppercase tracking-wider font-body">{doc.specialty}</p>
                      <h3 className="font-heading text-xl font-semibold text-synapse-deep mt-1">{doc.title ? `${doc.title} ` : ""}{doc.full_name}</h3>
                      {doc.department && (
                        <span className="inline-block mt-1 text-xs bg-synapse-linen text-synapse-slate px-3 py-1 rounded-full font-body">{doc.department}</span>
                      )}
                      {doc.bio && <p className="text-synapse-slate text-sm mt-3 line-clamp-3 font-body leading-relaxed">{doc.bio}</p>}
                      {doc.qualifications && (
                        <div className="mt-3 flex items-start gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-[#00D1FF] shrink-0 mt-0.5" />
                          <p className="text-synapse-slate text-xs font-body line-clamp-2">{doc.qualifications}</p>
                        </div>
                      )}
                      <div className="mt-4 pt-4 border-t border-border/40 flex items-center justify-between">
                        <Link to="/rendez-vous" className="inline-flex items-center gap-1 text-[#00D1FF] text-sm font-medium hover:gap-2 transition-all font-body">
                          <Calendar className="w-4 h-4" /> Rendez-vous
                        </Link>
                        {doc.is_featured && (
                          <span className="flex items-center gap-1 text-xs text-amber-600 font-body">
                            <Award className="w-3.5 h-3.5" /> Référent
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}