import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Star, ChevronRight, Quote, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Button } from "@/components/ui/button";
import moment from "moment";

export default function Testimonials() {
  useSEO({ title: "Témoignages patients — INAREF", description: "Découvrez les témoignages et succès thérapeutiques de nos patients à l'INAREF.", canonical: "/testimonials" });
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.PatientReview.filter({ is_approved: true }, "-date", 100)
      .then(setReviews)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const avg = reviews.length ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1) : null;

  return (
    <>
      <PageBanner variant="articles">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Témoignages</span>
          </div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Témoignages patients</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">Les récits et succès thérapeutiques de nos patients — la plus belle reconnaissance de notre engagement.</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" /></div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-20">
              <Quote className="w-12 h-12 text-synapse-slate/30 mx-auto mb-4" />
              <p className="text-synapse-slate font-body">Les premiers témoignages validés apparaîtront ici prochainement.</p>
            </div>
          ) : (
            <>
              {avg && (
                <div className="flex items-center justify-center gap-3 mb-12">
                  <div className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`w-6 h-6 ${i <= Math.round(avg) ? "text-amber-400 fill-amber-400" : "text-gray-300"}`} />)}</div>
                  <span className="font-heading text-2xl font-bold text-synapse-deep">{avg}/5</span>
                  <span className="text-synapse-slate font-body">· {reviews.length} avis vérifié(s)</span>
                </div>
              )}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviews.map((r, i) => (
                  <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.08 }}
                    className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 flex flex-col">
                    <Quote className="w-8 h-8 text-[#00D1FF]/30 mb-3" />
                    <p className="text-synapse-slate font-body leading-relaxed flex-1">"{r.comment}"</p>
                    <div className="flex mt-4">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`w-4 h-4 mr-0.5 ${s <= (r.rating || 0) ? "text-amber-400 fill-amber-400" : "text-gray-300"}`} />)}</div>
                    <div className="mt-4 pt-4 border-t border-border/40">
                      <p className="font-heading font-semibold text-synapse-deep">{r.patient_name}</p>
                      {r.date && <p className="text-xs text-synapse-slate font-body">{moment(r.date).format("MMMM YYYY")}</p>}
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          <div className="mt-16 text-center bg-synapse-linen rounded-3xl p-10">
            <MessageSquare className="w-10 h-10 text-[#00D1FF] mx-auto mb-4" />
            <h2 className="font-heading text-2xl font-bold text-synapse-deep">Vous avez été accompagné à l'INAREF ?</h2>
            <p className="text-synapse-slate font-body mt-2 max-w-xl mx-auto">Partagez votre expérience pour aider d'autres patients à découvrir nos soins.</p>
            <Link to="/contact"><Button className="mt-6 bg-synapse-deep text-white rounded-full font-body">Partager mon témoignage</Button></Link>
          </div>
        </div>
      </section>
    </>
  );
}