import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { getTherapists, getServicesForTherapist } from "@/lib/supabaseApi";
import { ChevronRight, Calendar, Phone, Mail, Stethoscope, GraduationCap, User, ArrowLeft, ArrowRight } from "lucide-react";
import NewsletterWidget from "@/components/newsletter/NewsletterWidget";
import { Button } from "@/components/ui/button";
import PageBanner from "@/components/layout/PageBanner";
import useSEO from "@/hooks/useSEO";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { motion } from "framer-motion";

export default function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [colleagues, setColleagues] = useState([]);
  const [linkedServices, setLinkedServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTherapists().then((all) => {
      const found = (all || []).find((d) => String(d.id) === String(id));
      setDoctor(found || null);
      if (found) {
        setColleagues(
          (all || [])
            .filter((d) => d.id !== found.id && d.specialty_category === found.specialty_category)
            .slice(0, 3)
        );
        getServicesForTherapist(found.id)
          .then((s) => setLinkedServices(s || []))
          .catch(() => {});
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const displayName = doctor ? `${doctor.title ? doctor.title + " " : ""}${doctor.full_name || doctor.name}` : "";

  useSEO({
    title: doctor ? `${displayName} — ${doctor.specialty || doctor.specialty_category}` : "Médecin",
    description: doctor
      ? `${displayName}, spécialiste en ${doctor.specialty || doctor.specialty_category} à l'INAREF, Yaoundé. ${doctor.bio ? doctor.bio.substring(0, 120) + "…" : ""}`
      : "",
    canonical: `/medecins/${id}`,
  });

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" />
    </div>
  );

  if (!doctor) return (
    <div className="text-center py-24">
      <User className="w-16 h-16 text-synapse-slate/20 mx-auto mb-4" />
      <p className="font-body text-synapse-slate text-lg">Médecin introuvable.</p>
      <Link to="/medecins" className="inline-flex items-center gap-1.5 mt-4 text-[#00D1FF] font-body text-sm hover:underline">
        <ArrowLeft className="w-4 h-4" /> Retour à l'équipe
      </Link>
    </div>
  );

  // Physician JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "name": displayName,
    "medicalSpecialty": doctor.specialty || doctor.specialty_category,
    "worksFor": { "@type": "MedicalOrganization", "name": "INAREF", "url": "https://inaref.com" },
    "url": `https://inaref.com/medecins/${id}`,
    ...(doctor.photo_url ? { image: doctor.photo_url } : {}),
    ...(doctor.bio ? { description: doctor.bio } : {}),
    ...(doctor.email ? { email: doctor.email } : {}),
  };

  const qualifications = doctor.qualifications
    ? doctor.qualifications.split(/[,\n]/).map((q) => q.trim()).filter(Boolean)
    : [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BreadcrumbJsonLd items={[
        { name: "Accueil", url: "/" },
        { name: "Médecins & Thérapeutes", url: "/medecins" },
        { name: displayName, url: `/medecins/${id}` },
      ]} />

      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body flex-wrap">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/medecins" className="hover:text-synapse-deep">Médecins & Thérapeutes</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium truncate max-w-xs">{displayName}</span>
        </div>
      </div>

      {/* Hero banner */}
      <PageBanner variant="doctors">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-8">
            {/* Photo */}
            <div className="w-32 h-32 lg:w-44 lg:h-44 rounded-2xl overflow-hidden bg-white/10 border-2 border-white/20 shrink-0 shadow-xl">
              {doctor.photo_url ? (
                <img src={doctor.photo_url} alt={`Photo de ${displayName}`} className="w-full h-full object-cover" loading="eager" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-16 h-16 text-white/30" />
                </div>
              )}
            </div>
            {/* Info */}
            <div className="flex-1 pb-1">
              <p className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body mb-2">
                {doctor.specialty_category || doctor.department}
              </p>
              <h1 className="font-heading text-3xl lg:text-5xl font-bold text-white leading-tight">{displayName}</h1>
              {doctor.specialty && doctor.specialty !== doctor.specialty_category && (
                <p className="text-white/70 text-lg mt-3 font-body">{doctor.specialty}</p>
              )}
              <div className="flex flex-wrap gap-3 mt-6">
                <Link to="/rendez-vous">
                  <Button className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-6 font-body">
                    <Calendar className="w-4 h-4 mr-2" /> Prendre rendez-vous
                  </Button>
                </Link>
                <a href="tel:+237657751413">
                  <Button variant="outline" className="border-white/25 text-white hover:bg-white/10 rounded-full px-6 font-body">
                    <Phone className="w-4 h-4 mr-2" /> Appeler
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </PageBanner>

      {/* Content */}
      <section className="py-12 lg:py-20 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-10">

            {/* Main column */}
            <div className="lg:col-span-2 space-y-8">

              {/* Bio */}
              {doctor.bio && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="font-heading text-xl font-bold text-synapse-deep mb-4">Présentation</h2>
                  <p className="text-synapse-slate font-body text-base leading-relaxed whitespace-pre-line">{doctor.bio}</p>
                </motion.div>
              )}

              {/* Qualifications */}
              {qualifications.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                  className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="font-heading text-xl font-bold text-synapse-deep mb-5 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#00D1FF]" /> Formations & Titres
                  </h2>
                  <ul className="space-y-2">
                    {qualifications.map((q, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00D1FF] shrink-0 mt-2" aria-hidden="true" />
                        <span className="text-synapse-slate font-body text-sm">{q}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Specialty & department info */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl p-8 shadow-sm">
                <h2 className="font-heading text-xl font-bold text-synapse-deep mb-5 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-[#00D1FF]" /> Domaine d'activité
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {doctor.specialty && (
                    <div className="bg-synapse-linen rounded-xl p-4">
                      <p className="text-xs font-semibold text-synapse-slate/60 uppercase tracking-wide font-body mb-1">Spécialité</p>
                      <p className="font-body text-synapse-deep font-medium">{doctor.specialty}</p>
                    </div>
                  )}
                  {doctor.specialty_category && (
                    <div className="bg-synapse-linen rounded-xl p-4">
                      <p className="text-xs font-semibold text-synapse-slate/60 uppercase tracking-wide font-body mb-1">Département</p>
                      <p className="font-body text-synapse-deep font-medium">{doctor.specialty_category}</p>
                    </div>
                  )}
                  {doctor.department && doctor.department !== doctor.specialty_category && (
                    <div className="bg-synapse-linen rounded-xl p-4">
                      <p className="text-xs font-semibold text-synapse-slate/60 uppercase tracking-wide font-body mb-1">Unité</p>
                      <p className="font-body text-synapse-deep font-medium">{doctor.department}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              {/* RDV card */}
              <div className="bg-synapse-deep rounded-2xl p-6 text-white">
                <h3 className="font-heading font-semibold text-lg mb-2">Prendre rendez-vous</h3>
                <p className="text-white/70 text-sm font-body mb-5">Consultez {doctor.title || "ce praticien"} pour une prise en charge personnalisée.</p>
                <Link to="/rendez-vous">
                  <Button className="w-full bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-xl font-body">
                    <Calendar className="w-4 h-4 mr-2" /> Demander un RDV
                  </Button>
                </Link>
              </div>

              {/* Contact */}
              <div className="bg-white border border-border/50 rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-synapse-deep mb-4">Contact INAREF</h3>
                <div className="space-y-3">
                  <a href="tel:+237657751413" className="flex items-center gap-2 text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm">
                    <Phone className="w-4 h-4 text-[#00D1FF]" /> (+237) 657 751 413
                  </a>
                  <a href="tel:+237651681474" className="flex items-center gap-2 text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm">
                    <Phone className="w-4 h-4 text-[#00D1FF]" /> (+237) 651 681 474
                  </a>
                  <a href="mailto:admissions@inaref.com" className="flex items-center gap-2 text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm">
                    <Mail className="w-4 h-4 text-[#00D1FF]" /> admissions@inaref.com
                  </a>
                </div>
              </div>

              {/* Linked services */}
              <div className="bg-white border border-border/50 rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-synapse-deep mb-3 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-[#00D1FF]" /> Services associés
                </h3>
                {linkedServices.length > 0 ? (
                  <div className="space-y-1">
                    {linkedServices.map((s) => (
                      <Link key={s.id} to={`/services/${s.id}`} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0 hover:text-[#00D1FF] transition-colors group">
                        <span className="text-sm text-synapse-slate group-hover:text-[#00D1FF] font-body leading-tight">{s.name || s.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/40 group-hover:text-[#00D1FF] shrink-0" />
                      </Link>
                    ))}
                    <Link to="/services" className="flex items-center justify-between pt-2 text-xs text-synapse-slate/50 hover:text-[#00D1FF] transition-colors font-body group">
                      <span>Tous nos services</span>
                      <ArrowRight className="w-3 h-3 group-hover:text-[#00D1FF]" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Link to="/services" className="flex items-center justify-between py-2 text-sm text-synapse-slate hover:text-[#00D1FF] transition-colors font-body group">
                      <span>Tous nos services</span>
                      <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/40 group-hover:text-[#00D1FF]" />
                    </Link>
                    <Link to="/rendez-vous" className="flex items-center justify-between py-2 text-sm text-synapse-slate hover:text-[#00D1FF] transition-colors font-body group border-t border-border/30">
                      <span>Demander une consultation</span>
                      <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/40 group-hover:text-[#00D1FF]" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Newsletter */}
              <NewsletterWidget variant="light" />

              <Link to="/medecins" className="inline-flex items-center gap-1 text-synapse-slate hover:text-synapse-deep transition-colors font-body text-sm">
                <ArrowLeft className="w-3.5 h-3.5" /> Retour à l'équipe
              </Link>
            </div>
          </div>

          {/* Colleagues */}
          {colleagues.length > 0 && (
            <div className="mt-16">
              <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-6">Autres spécialistes du même département</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {colleagues.map((doc) => {
                  const name = `${doc.title ? doc.title + " " : ""}${doc.full_name || doc.name}`;
                  return (
                    <Link key={doc.id} to={`/medecins/${doc.id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex items-center gap-4 p-4">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-synapse-linen shrink-0">
                        {doc.photo_url ? (
                          <img src={doc.photo_url} alt={`Photo de ${name}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><User className="w-7 h-7 text-synapse-slate/20" /></div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#00D1FF] font-semibold font-body uppercase tracking-wide truncate">{doc.specialty_category}</p>
                        <p className="font-heading font-semibold text-synapse-deep text-sm truncate">{name}</p>
                        <p className="text-xs text-synapse-slate font-body truncate">{doc.specialty}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}