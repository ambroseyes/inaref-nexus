import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home, Stethoscope, GraduationCap, HelpCircle, Map as MapIcon } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { useI18n } from "@/i18n/I18nContext";

const GROUP_ICONS = [Home, Stethoscope, GraduationCap, HelpCircle];

export default function Sitemap() {
  const { t } = useI18n();
  useSEO({ title: t("sitemap.seo.title"), description: t("sitemap.seo.description"), canonical: "/sitemap" });
  const groups = t("sitemap.groups").map((g, gi) => ({ ...g, icon: GROUP_ICONS[gi] }));

  return (
    <>
      <PageBanner variant="default">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("sitemap.breadcrumb")}</span></div>
          <div className="flex items-center gap-3"><MapIcon className="w-7 h-7 text-synapse-spark" /><h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("sitemap.title")}</h1></div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("sitemap.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-6">
            {groups.map((g, gi) => (
              <motion.div key={gi} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: gi * 0.08 }} className="bg-white rounded-2xl border border-border/50 shadow-xs p-7">
                <div className="flex items-center gap-3 mb-5"><div className="w-10 h-10 rounded-xl bg-synapse-deep flex items-center justify-center"><g.icon className="w-5 h-5 text-synapse-spark" /></div><h2 className="font-heading text-lg font-semibold text-synapse-deep">{g.title}</h2></div>
                <ul className="space-y-2.5">
                  {g.links.map((l) => (<li key={l.path}><Link to={l.path} className="flex items-center gap-2 text-synapse-slate text-sm font-body hover:text-synapse-spark transition-colors"><ChevronRight className="w-4 h-4 text-synapse-spark" /> {l.label}</Link></li>))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}