import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle, ChevronRight, ArrowRight, Users, Award, BookOpen, Microscope, Monitor, Activity, Building } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import PhotoGallery from "@/components/medicalcenter/PhotoGallery";
import ContactMap from "@/components/about/ContactMap";
import { useI18n } from "@/i18n/I18nContext";

const BANNER = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";
const IMG1 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124824.jpg";
const IMG2 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123426.jpg";
const IMG3 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_125057.jpg";
const IMG4 = "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123908.jpg";

const VALUE_ICONS = [Users, Award, BookOpen, Microscope];
const FACILITY_ICONS = [Microscope, Monitor, Activity, Building];

export default function About() {
  const { t } = useI18n();
  const values = t("about.method.values").map((v, i) => ({ ...v, icon: VALUE_ICONS[i] }));
  const facilities = t("about.infra.facilities").map((f, i) => ({ ...f, icon: FACILITY_ICONS[i] }));
  const medicalBullets = t("about.medical.bullets");

  useSEO({ title: t("about.seo.title"), description: t("about.seo.description"), canonical: "/a-propos" });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: t("ui.home"), url: "/" }, { name: t("about.breadcrumb"), url: "/a-propos" }]} />

      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" aria-hidden="true" />
          <span className="text-synapse-deep font-medium">{t("about.breadcrumb")}</span>
        </div>
      </div>

      <section className="relative bg-synapse-deep min-h-[60vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={BANNER} alt="INAREF Yaoundé" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-linear-to-r from-synapse-deep via-synapse-deep/80 to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.hero.eyebrow")}</span>
            <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4 leading-tight">{t("about.hero.title")}</h1>
            <p className="text-white/70 text-xl mt-6 leading-relaxed font-body">{t("about.hero.desc")}</p>
            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-7 py-3.5 bg-synapse-spark text-synapse-deep rounded-full font-semibold hover:bg-synapse-spark/90 transition-colors font-body">{t("about.hero.cta1")}</Link>
              <Link to="/services" className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/25 text-white rounded-full hover:bg-white/10 transition-colors font-body">{t("about.hero.cta2")} <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.preamble.eyebrow")}</span>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3 leading-tight">{t("about.preamble.title")}</h2>
              <div className="mt-6 space-y-4 text-synapse-slate font-body leading-relaxed">
                <p>{t("about.preamble.p1")}</p>
                <p>{t("about.preamble.p2")}</p>
                <p>{t("about.preamble.p3")}</p>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
              <img src={IMG1} alt="INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg" />
              <img src={IMG2} alt="INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg mt-8" />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-synapse-linen overflow-x-clip">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4 order-2 lg:order-1">
              <img src={IMG3} alt="INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg" />
              <img src={IMG4} alt="INAREF" className="rounded-2xl w-full aspect-square object-cover shadow-lg mt-8" />
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-1 lg:order-2">
              <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.medical.eyebrow")}</span>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("about.medical.title")}</h2>
              <div className="mt-6 space-y-4 text-synapse-slate font-body leading-relaxed">
                <p>{t("about.medical.p1")}</p>
                <p>{t("about.medical.p2")}</p>
              </div>
              <div className="mt-6 space-y-2.5">
                {medicalBullets.map((item) => (
                  <div key={item} className="flex items-start gap-2"><CheckCircle className="w-5 h-5 text-synapse-spark shrink-0 mt-0.5" /><span className="text-synapse-slate font-body text-sm">{item}</span></div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.method.eyebrow")}</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">{t("about.method.title")}</h2>
            <p className="text-synapse-slate text-lg mt-4 font-body leading-relaxed">{t("about.method.desc")}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-white border border-border/50 rounded-2xl p-7 shadow-xs hover:shadow-md transition-all">
                <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center mb-5"><val.icon className="w-6 h-6 text-synapse-spark" /></div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{val.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <PhotoGallery />

      <section className="py-16 bg-synapse-linen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.infra.eyebrow")}</span>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("about.infra.title")}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {facilities.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-white rounded-2xl p-6 shadow-xs text-center">
                <div className="w-14 h-14 rounded-2xl bg-synapse-deep mx-auto flex items-center justify-center mb-5"><f.icon className="w-7 h-7 text-synapse-spark" /></div>
                <h3 className="font-heading font-semibold text-synapse-deep">{f.title}</h3>
                <p className="text-synapse-slate text-sm mt-3 leading-relaxed font-body">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-synapse-deep text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.mission.eyebrow")}</span>
              <h2 className="font-heading text-3xl font-bold text-white mt-3">{t("about.mission.title")}</h2>
              <p className="text-white/70 mt-5 leading-relaxed font-body">{t("about.mission.p1")}</p>
              <p className="text-white/70 mt-4 leading-relaxed font-body">{t("about.mission.p2")}</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("about.vision.eyebrow")}</span>
              <h2 className="font-heading text-3xl font-bold text-white mt-3">{t("about.vision.title")}</h2>
              <p className="text-white/70 mt-5 leading-relaxed font-body">{t("about.vision.p1")}</p>
              <Link to="/rendez-vous" className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-synapse-spark text-synapse-deep rounded-full font-semibold hover:bg-synapse-spark/90 transition-colors font-body">{t("about.vision.cta")} <ArrowRight className="w-4 h-4" /></Link>
            </motion.div>
          </div>
        </div>
      </section>

      <ContactMap />
    </>
  );
}