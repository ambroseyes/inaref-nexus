import React, { useState } from "react";
import { insertContact } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Phone, Mail, MapPin, Clock, CheckCircle, Send } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";
import useSEO from "@/hooks/useSEO";

export default function Contact() {
  const { t } = useI18n();
  useSEO({ title: t("contact.seo.title"), description: t("contact.seo.description"), canonical: "/contact" });
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast({ title: t("ui.requiredTitle"), description: t("contact.requiredDesc"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await insertContact(form);
      setSubmitted(true);
    } catch {
      // Ne jamais afficher « envoyé » ni laisser le bouton figé quand l'envoi échoue : le visiteur doit le savoir.
      toast({ title: t("contact.sendErrorTitle"), description: t("contact.sendErrorDesc"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const infoItems = [
    { icon: MapPin, title: t("contact.infoAddress"), lines: t("contact.infoAddressLines") },
    { icon: Phone, title: t("contact.infoPhone"), lines: ["(+237) 657 751 413", "(+237) 651 681 474"], links: ["tel:+237657751413", "tel:+237651681474"] },
    { icon: Mail, title: t("contact.infoEmail"), lines: ["admissions@inaref.com"], links: ["mailto:admissions@inaref.com"] },
    { icon: Clock, title: t("contact.infoHours"), lines: [t("contact.infoHours1"), t("contact.infoHours2")] },
  ];

  return (
    <>
      <PageBanner variant="contact">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("contact.eyebrow")}</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">{t("contact.title")}</h1>
          <p className="text-white/70 text-lg mt-6 font-body">{t("contact.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="space-y-8">
              {infoItems.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center shrink-0"><item.icon className="w-6 h-6 text-synapse-spark" /></div>
                  <div>
                    <h3 className="font-heading font-semibold text-synapse-deep">{item.title}</h3>
                    {item.lines.map((line, j) => item.links ? <a key={j} href={item.links[j]} className="block text-synapse-slate hover:text-synapse-spark text-sm font-body transition-colors">{line}</a> : <p key={j} className="text-synapse-slate text-sm font-body">{line}</p>)}
                  </div>
                </motion.div>
              ))}
              <div className="rounded-2xl overflow-hidden shadow-lg h-64">
                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.7!2d11.55!3d3.83!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sOdza%2C+Yaound%C3%A9!5e0!3m2!1sfr!2scm!4v1" width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="INAREF location" />
              </div>
            </div>

            <div className="lg:col-span-2">
              {submitted ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-12 shadow-xs text-center">
                  <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-6"><CheckCircle className="w-10 h-10 text-emerald-600" /></div>
                  <h2 className="font-heading text-2xl font-bold text-synapse-deep">{t("contact.sentTitle")}</h2>
                  <p className="text-synapse-slate mt-4 font-body">{t("contact.sentDesc")}</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-xs space-y-6">
                {/* Piège à robots : invisible et hors tabulation pour un humain, le serveur ignore silencieusement toute soumission qui le remplit. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} /></label>
                </div>
                  <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-2">{t("contact.formTitle")}</h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div><Label className="font-body text-sm font-medium text-synapse-deep">{t("contact.name")}</Label><Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder={t("contact.namePlaceholder")} className="mt-1.5 rounded-xl h-12" /></div>
                    <div><Label className="font-body text-sm font-medium text-synapse-deep">{t("contact.email")}</Label><Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="email@exemple.com" className="mt-1.5 rounded-xl h-12" /></div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div><Label className="font-body text-sm font-medium text-synapse-deep">{t("contact.phone")}</Label><Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+237 6XX XXX XXX" className="mt-1.5 rounded-xl h-12" /></div>
                    <div><Label className="font-body text-sm font-medium text-synapse-deep">{t("contact.subject")}</Label><Input value={form.subject} onChange={(e) => update("subject", e.target.value)} placeholder={t("contact.subjectPlaceholder")} className="mt-1.5 rounded-xl h-12" /></div>
                  </div>
                  <div><Label className="font-body text-sm font-medium text-synapse-deep">{t("contact.message")}</Label><Textarea value={form.message} onChange={(e) => update("message", e.target.value)} placeholder={t("contact.messagePlaceholder")} rows={6} className="mt-1.5 rounded-xl" /></div>
                  <Button type="submit" disabled={loading} size="lg" className="w-full bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-xl h-14 text-base font-body"><Send className="w-5 h-5 mr-2" /> {loading ? t("ui.sending") : t("contact.submit")}</Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}