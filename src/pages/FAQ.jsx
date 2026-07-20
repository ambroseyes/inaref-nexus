import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, ChevronRight } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import useSEO from "@/hooks/useSEO";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/i18n/I18nContext";

const CATEGORY_ORDER = ["Général", "Rendez-vous", "Services", "Rééducation", "Neurologie", "Paiement", "Parcours patient"];

export default function FAQ() {
  const { t } = useI18n();
  const [activeCategory, setActiveCategory] = useState("__all__");
  const [dbFaqs, setDbFaqs] = useState([]);
  const categoryLabels = t("faq.categoryLabels");
  const staticFaqs = t("faq.static");

  useEffect(() => {
    base44.entities.FAQ.list("-order").then((data) => setDbFaqs(data || [])).catch(() => setDbFaqs([]));
  }, []);

  const allFaqs = [
    ...dbFaqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category, order: f.order ?? 0 })),
    ...staticFaqs.map((f) => ({ ...f, order: f.order ?? 999 })),
  ].sort((a, b) => (a.order || 0) - (b.order || 0));

  const presentCategories = CATEGORY_ORDER.filter((c) => allFaqs.some((f) => f.category === c));
  const categories = [{ key: "__all__", label: t("faq.all") }, ...presentCategories.map((c) => ({ key: c, label: categoryLabels[c] || c }))];

  const filtered = activeCategory === "__all__" ? allFaqs : allFaqs.filter((f) => f.category === activeCategory);

  const faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": allFaqs.map((faq) => ({ "@type": "Question", "name": faq.question, "acceptedAnswer": { "@type": "Answer", "text": faq.answer } })) };

  useSEO({ title: t("faq.seo.title"), description: t("faq.seo.description"), canonical: "/faq", jsonLd: faqJsonLd });

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: t("ui.home"), url: "/" }, { name: t("faq.breadcrumb"), url: "/faq" }]} />

      <nav aria-label="Breadcrumb" className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">{t("ui.home")}</Link>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
          <span className="text-synapse-deep font-medium">{t("faq.breadcrumb")}</span>
        </div>
      </nav>

      <PageBanner variant="faq">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("faq.support")}</span>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white mt-4">{t("faq.title")}</h1>
          <p className="text-white/70 text-lg mt-4 font-body">{t("faq.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24" aria-label="FAQ">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex flex-wrap gap-2 mb-10 justify-center" role="group" aria-label="Filter by topic">
            {categories.map((c) => (
              <button key={c.key} onClick={() => setActiveCategory(c.key)} className={`px-4 py-2 rounded-full text-sm font-medium font-body transition-colors ${activeCategory === c.key ? "bg-synapse-deep text-white" : "bg-synapse-linen text-synapse-slate hover:bg-border"}`}>{c.label}</button>
            ))}
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {filtered.map((faq, i) => (
              <motion.div key={faq.id || i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}>
                <AccordionItem value={faq.id || String(i)} className="bg-white rounded-2xl border border-border/50 shadow-sm px-6">
                  <AccordionTrigger className="text-left font-heading font-semibold text-synapse-deep hover:no-underline py-5 text-base">{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-synapse-slate font-body pb-5 leading-relaxed text-sm">
                    {faq.answer}
                    {faq.category && <span className="inline-block mt-3 text-xs bg-synapse-linen text-synapse-slate px-3 py-1 rounded-full">{categoryLabels[faq.category] || faq.category}</span>}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>

          <div className="mt-12 text-center p-8 bg-synapse-linen rounded-2xl">
            <HelpCircle className="w-10 h-10 text-[#00D1FF] mx-auto mb-4" aria-hidden="true" />
            <h2 className="font-heading text-xl font-semibold text-synapse-deep">{t("faq.notFoundTitle")}</h2>
            <p className="text-synapse-slate font-body text-sm mt-2 mb-5">{t("faq.notFoundDesc")}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="tel:+237657751413" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-synapse-deep text-white rounded-full text-sm font-body font-medium">{t("faq.callNow")}</a>
              <Link to="/contact" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-synapse-deep text-synapse-deep rounded-full text-sm font-body font-medium hover:bg-synapse-deep hover:text-white transition-colors">{t("faq.sendMsg")}</Link>
            </div>
          </div>

          <nav aria-label="Related pages" className="mt-8 grid sm:grid-cols-3 gap-3 text-center">
            <Link to="/services" className="p-4 bg-white rounded-xl border border-border/50 hover:shadow-md transition-all"><p className="font-heading font-semibold text-synapse-deep text-sm">{t("faq.linkServicesTitle")}</p><p className="text-xs text-synapse-slate font-body mt-1">{t("faq.linkServicesDesc")}</p></Link>
            <Link to="/medecins" className="p-4 bg-white rounded-xl border border-border/50 hover:shadow-md transition-all"><p className="font-heading font-semibold text-synapse-deep text-sm">{t("faq.linkTeamTitle")}</p><p className="text-xs text-synapse-slate font-body mt-1">{t("faq.linkTeamDesc")}</p></Link>
            <Link to="/rendez-vous" className="p-4 bg-white rounded-xl border border-border/50 hover:shadow-md transition-all"><p className="font-heading font-semibold text-synapse-deep text-sm">{t("faq.linkRdvTitle")}</p><p className="text-xs text-synapse-slate font-body mt-1">{t("faq.linkRdvDesc")}</p></Link>
          </nav>
        </div>
      </section>
    </>
  );
}