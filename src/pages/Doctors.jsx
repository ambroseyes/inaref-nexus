import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, Calendar, User, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import PageBanner from "@/components/layout/PageBanner";
import useSEO from "@/hooks/useSEO";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDept, setActiveDept] = useState(null);

  useSEO({
    title: "Médecins & Thérapeutes",
    description: "Rencontrez l'équipe pluridisciplinaire de l'INAREF : neurologues, médecins rééducateurs, kinésithérapeutes, ergothérapeutes et orthophonistes à Yaoundé.",
    canonical: "/medecins",
  });

  useEffect(() => {
    base44.entities.Doctor.list("order", 50)
      .then((d) => { setDoctors(d || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Physician JSON-LD — only real fields, never invented
  const physicianJsonLd = doctors.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": doctors.map((doc, idx) => {
      const person = {
        "@type": "Physician",
        "position": idx + 1,
        "name": `${doc.title ? doc.title + " " : ""}${doc.full_name || doc.name}`,
        "medicalSpecialty": doc.specialty || doc.specialty_category,
        "worksFor": { "@type": "MedicalOrganization", "name": "INAREF", "url": "https://inaref.com" },
      };
      if (doc.photo_url) person["image"] = doc.photo_url;
      if (doc.bio) person["description"] = doc.bio;
      return person;
    }),
  } : null;

  const departments = [...new Set(doctors.map((d) => d.department).filter(Boolean))];

  const filtered = doctors.filter((d) => {
    const name = `${d.title ? d.title + " " : ""}${d.full_name || ""}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || (d.specialty || "").toLowerCase().includes(search.toLowerCase()) || (d.department || "").toLowerCase().includes(search.toLowerCase());
    const matchDept = !activeDept || d.department === activeDept;
    return matchSearch && matchDept;
  });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: "/" }, { name: "Médecins & Thérapeutes", url: "/medecins" }]} />
      {physicianJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(physicianJsonLd) }} />
      )}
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
              <button key={d} onClick={() => setActiveDept(d === activeDept ? null : d)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${activeDept === d ? "bg-synapse-deep text-white" : "text-synapse-slate hover:bg-synapse-linen"}`} title={d}>{d.length > 30 ? d.substring(0, 28) + "…" : d}</button>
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
                  <Link to={`/medecins/${doc.id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all h-full flex flex-col">
                    <div className="aspect-square bg-synapse-linen flex items-center justify-center overflow-hidden">
                      {doc.photo_url ? (
                        <img src={doc.photo_url} alt={`Photo de ${doc.title ? doc.title + " " : ""}${doc.full_name || doc.name}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      ) : (
                        <User className="w-20 h-20 text-synapse-slate/20" />
                      )}
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-[#00D1FF] text-xs font-semibold uppercase tracking-wider font-body">{doc.department}</p>
                      <h3 className="font-heading text-xl font-semibold text-synapse-deep mt-1">{doc.title ? `${doc.title} ` : ""}{doc.full_name || doc.name}</h3>
                      {doc.specialty && <p className="text-sm text-synapse-slate font-body mt-1">{doc.specialty}</p>}
                      <div className="mt-auto pt-4 border-t border-border/40 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[#00D1FF] text-sm font-medium font-body group-hover:gap-2 transition-all">
                          Voir le profil <ArrowRight className="w-4 h-4" />
                        </span>
                        <Link to="/rendez-vous" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-synapse-slate text-xs font-body hover:text-[#00D1FF] transition-colors">
                          <Calendar className="w-3.5 h-3.5" /> RDV
                        </Link>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}