import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, HeartHandshake, Building2, Sparkles, Users, Armchair, Sun, Images, Calendar, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { useI18n } from "@/i18n/I18nContext";

const SECTION_ICONS = [HeartHandshake, Building2, Sparkles, Users, Armchair, Sun];
const PHOTOS = [
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124838.jpg",
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124625.jpg",
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_125057.jpg",
];

export default function LifeAtCenter() {
  const { t } = useI18n();
  useSEO({ title: t("lifeAtCenter.seo.title"), description: t("lifeAtCenter.seo.description"), canonical: "/vie-au-centre" });
  const sections = t("lifeAtCenter.sections").map((s, i) => ({ ...s, icon: SECTION_ICONS[i] || HeartHandshake }));

  return (
    <>
      <PageBanner variant="journey">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">{t("ui.home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{t("lifeAtCenter.breadcrumb")}</span>
          </div>
          <div className="flex items-center gap-3">
            <HeartHandshake className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("lifeAtCenter.title")}</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("lifeAtCenter.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("lifeAtCenter.eyebrow")}</span>
            <p className="text-synapse-slate text-lg mt-4 font-body leading-relaxed">{t("lifeAtCenter.intro")}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sections.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 3) * 0.08 }}
                className="bg-white rounded-2xl border border-border/50 shadow-sm p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-synapse-deep flex items-center justify-center mb-4">
                  <s.icon className="w-5 h-5 text-[#00D1FF]" />
                </div>
                <h3 className="font-heading font-semibold text-synapse-deep">{s.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-3xl font-bold text-synapse-deep">{t("lifeAtCenter.galleryTitle")}</h2>
            <p className="text-synapse-slate mt-3 font-body">{t("lifeAtCenter.galleryDesc")}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {PHOTOS.map((src, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`rounded-2xl overflow-hidden shadow-sm ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}
              >
                <img src={src} alt="" className="w-full h-48 md:h-56 object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/gallery" className="inline-flex items-center gap-2 text-[#00D1FF] font-medium font-body hover:gap-3 transition-all">
              <Images className="w-4 h-4" /> {t("lifeAtCenter.galleryBtn")}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-3xl font-bold text-synapse-deep">{t("lifeAtCenter.ctaTitle")}</h2>
          <p className="text-synapse-slate mt-3 font-body leading-relaxed">{t("lifeAtCenter.ctaDesc")}</p>
          <div className="flex flex-wrap gap-4 justify-center mt-8">
            <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-7 py-3.5 bg-synapse-deep text-white rounded-full font-semibold hover:bg-synapse-deep/90 transition-colors font-body">
              <Calendar className="w-4 h-4" /> {t("lifeAtCenter.bookBtn")}
            </Link>
            <Link to="/acces" className="inline-flex items-center gap-2 px-7 py-3.5 border border-synapse-deep/20 text-synapse-deep rounded-full hover:bg-synapse-linen transition-colors font-body">
              <MapPin className="w-4 h-4" /> {t("lifeAtCenter.accessBtn")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}