import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Star, MessageSquare, Quote, User } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import PageCTA from "@/components/pages/PageCTA";
import { useI18n } from "@/i18n/I18nContext";

function Stars({ value = 0 }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-4 h-4 ${s <= value ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
      ))}
    </div>
  );
}

export default function Testimonials() {
  const { t } = useI18n();

  useSEO({ title: t("testimonials.seo.title"), description: t("testimonials.seo.description"), canonical: "/temoignages" });

  // Les avis approuvés sont publiés par l'équipe INAREF. Aucune source de données n'est
  // encore connectée côté frontend : la page affiche l'état vide tant qu'aucun avis n'existe.
  const reviews = [];
  const loading = false;

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
    : null;

  return (
    <>
      <PageBanner variant="journey">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{t("testimonials.breadcrumb")}</span>
          </div>
          <div className="flex items-center gap-3">
            <Quote className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("testimonials.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("testimonials.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => <div key={i} className="bg-white rounded-2xl h-56 animate-pulse border border-border/50" />)}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-border/50 max-w-2xl mx-auto">
              <MessageSquare className="w-12 h-12 text-synapse-slate/20 mx-auto mb-4" />
              <p className="text-synapse-slate font-body">{t("testimonials.empty")}</p>
              <p className="text-synapse-slate/60 text-sm font-body mt-1">{t("testimonials.emptyDesc")}</p>
            </div>
          ) : (
            <>
              {avg && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12 bg-synapse-linen rounded-2xl p-6">
                  <div className="text-center">
                    <p className="font-heading text-4xl font-bold text-synapse-deep">{avg}</p>
                    <p className="text-xs uppercase tracking-wider text-synapse-slate font-body mt-1">{t("testimonials.ratingLabel")}</p>
                  </div>
                  <div className="w-px h-12 bg-border hidden sm:block" />
                  <div className="text-center">
                    <Stars value={Math.round(Number(avg))} />
                    <p className="text-sm text-synapse-slate font-body mt-1">{t("testimonials.reviewsCount", { n: reviews.length })}</p>
                  </div>
                </div>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviews.map((r, i) => (
                  <motion.div
                    key={r.id || i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 3) * 0.08 }}
                    className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 flex flex-col"
                  >
                    <Quote className="w-7 h-7 text-[#00D1FF]/40 mb-3" />
                    <p className="text-synapse-slate text-sm font-body leading-relaxed flex-1">{r.comment}</p>
                    <div className="flex items-center gap-3 mt-5 pt-4 border-t border-border/40">
                      <div className="w-9 h-9 rounded-full bg-synapse-linen flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-synapse-slate/50" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-synapse-deep text-sm font-body truncate">{r.patient_name}</p>
                        <Stars value={Number(r.rating) || 0} />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="py-12 bg-synapse-linen">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-2xl font-bold text-synapse-deep">{t("testimonials.trustTitle")}</h2>
          <p className="text-synapse-slate mt-3 font-body leading-relaxed">{t("testimonials.trustDesc")}</p>
        </div>
      </section>

      <PageCTA
        title={t("testimonials.ctaTitle")}
        desc={t("testimonials.ctaDesc")}
        primaryLabel={t("testimonials.leaveBtn")}
        primaryTo="/contact"
        secondaryLabel={t("ui.callNow")}
      />
    </>
  );
}