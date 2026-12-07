import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight, Phone, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

// Photo réelle du centre (URL directe de la médiathèque, pas le cache slider fragile
// de l'ancien site — c'est probablement ce cache expiré qui causait le hero blanc).
const HERO_IMG = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";

export default function HeroSection() {
  const { t } = useI18n();
  const heroStats = [
    { num: "268", ...t("home.hero.features")[0] },
    { num: "17", ...t("home.hero.features")[1] },
    { num: "99%", ...t("home.hero.features")[2] },
    { num: "7", ...t("home.hero.features")[3] },
  ];
  const featured = t("home.hero.featuredList");

  return (
    <section className="relative overflow-hidden bg-synapse-deep min-h-[88vh] flex items-center">
      <div className="absolute inset-0">
        <img src={HERO_IMG} alt="INAREF" className="w-full h-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-linear-to-r from-synapse-deep via-synapse-deep/90 to-synapse-deep/50" />
        <div className="absolute inset-0 bg-linear-to-t from-synapse-deep/60 via-transparent to-transparent" />
      </div>

      <div className="absolute top-20 right-10 w-64 h-64 rounded-full bg-synapse-spark/5 blur-3xl" />
      <div className="absolute bottom-10 left-20 w-48 h-48 rounded-full bg-synapse-spark/3 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-0 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left — Content */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xs border border-white/10 rounded-full px-4 py-2 mb-8">
              <div className="w-2 h-2 rounded-full bg-synapse-spark animate-pulse" />
              <span className="text-white/80 text-sm font-body">{t("home.hero.badge")}</span>
            </motion.div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.05]">
              {t("home.hero.title1")}<br />
              <span className="text-synapse-spark">{t("home.hero.title2")}</span>
              <br />
              <span className="text-3xl sm:text-4xl lg:text-5xl text-white/85">{t("home.hero.title3")}</span>
            </h1>

            <p className="text-white/70 text-lg lg:text-xl max-w-lg mt-8 leading-relaxed font-body">{t("home.hero.desc")}</p>

            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <Link to="/rendez-vous">
                <Button size="lg" className="bg-synapse-spark hover:bg-synapse-spark/90 text-synapse-deep font-semibold rounded-full px-8 h-14 text-base w-full sm:w-auto shadow-lg shadow-[#00D1FF]/20">
                  <Calendar className="w-5 h-5 mr-2" /> {t("home.hero.cta1")}
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="border-white/25 text-white hover:bg-white/10 hover:border-white/40 rounded-full px-8 h-14 text-base w-full sm:w-auto backdrop-blur-xs">
                  {t("home.hero.cta2")} <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-8">
              <Link to="/recherche" className="flex items-center gap-3 bg-white/10 backdrop-blur-xs border border-white/15 rounded-full px-5 py-3 max-w-sm hover:bg-white/15 transition-colors group">
                <Search className="w-4 h-4 text-white/50 group-hover:text-white/80 transition-colors" />
                <span className="text-white/50 text-sm font-body group-hover:text-white/70 transition-colors">{t("home.hero.searchPlaceholder")}</span>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-10 pt-8 border-t border-white/10">
              <p className="text-white/40 text-xs font-body uppercase tracking-wider mb-3">{t("home.hero.emergenciesLabel")}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="tel:+237657751413" className="flex items-center gap-3 text-white hover:text-synapse-spark transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-synapse-spark/15 flex items-center justify-center group-hover:bg-synapse-spark/25 transition-colors">
                    <Phone className="w-4 h-4 text-synapse-spark" />
                  </div>
                  <span className="font-heading font-semibold">+237 657 751 413</span>
                </a>
                <a href="tel:+237651681474" className="flex items-center gap-3 text-white/60 hover:text-synapse-spark transition-colors">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-white/40" />
                  </div>
                  <span className="font-heading font-semibold">+237 651 681 474</span>
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right — Feature cards */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {heroStats.map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                  className={`rounded-2xl p-6 border transition-all ${i === 0 ? "bg-synapse-spark/10 border-synapse-spark/20" : "bg-white/5 border-white/10"}`}>
                  <span className="font-heading text-4xl font-bold text-synapse-spark">{stat.num}</span>
                  <p className="text-white font-semibold text-sm mt-2 font-body">{stat.label}</p>
                  <p className="text-white/40 text-xs mt-0.5 font-body">{stat.desc}</p>
                </motion.div>
              ))}
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
              className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-6">
              <p className="text-white/50 text-xs font-body uppercase tracking-wider mb-3">{t("home.hero.featuredLabel")}</p>
              <div className="flex flex-wrap gap-2">
                {featured.map((s) => (
                  <Link key={s} to="/services" className="text-xs bg-white/10 text-white/70 px-3 py-1 rounded-full hover:bg-synapse-spark/20 hover:text-white transition-colors font-body">{s}</Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}