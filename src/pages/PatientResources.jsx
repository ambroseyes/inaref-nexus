import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ChevronRight, FileText, ClipboardList, Download, Clock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useI18n } from "@/i18n/I18nContext";
import downloadPatientDoc from "@/lib/patientDocDownload";

const GUIDE_ICONS = [ClipboardList, Clock, FileText];

export default function PatientResources() {
  const { t, locale } = useI18n();
  const [cat, setCat] = useState("all");
  useSEO({ title: t("patientResources.seo.title"), description: t("patientResources.seo.description"), canonical: "/patient-resources" });
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", reason: "" });
  const [saving, setSaving] = useState(false);
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const guides = t("patientResources.guides").map((g, i) => ({ ...g, icon: GUIDE_ICONS[i] }));
  const allDocs = t("patientResources.documents");
  const filteredDocs = cat === "all" ? allDocs : allDocs.filter((d) => d.category === cat);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) { toast({ title: t("patientResources.requiredMsg"), variant: "destructive" }); return; }
    setSaving(true);
    try {
      await base44.entities.Contact.create({ name: form.name, email: form.email, phone: form.phone, subject: t("patientResources.formTitle"), message: form.reason, source: "Site web", status: "Nouveau" });
      toast({ title: t("patientResources.successTitle"), description: t("patientResources.successDesc") });
      setForm({ name: "", email: "", phone: "", reason: "" });
    } catch {
      toast({ title: t("patientResources.errorTitle"), description: t("patientResources.errorDesc"), variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <>
      <PageBanner variant="journey">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3"><Link to="/" className="hover:text-white">{t("ui.home")}</Link><ChevronRight className="w-4 h-4" /><span className="text-white">{t("patientResources.breadcrumb")}</span></div>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">{t("patientResources.title")}</h1>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">{t("patientResources.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("patientResources.guidesEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("patientResources.guidesTitle")}</h2></div>
          <div className="grid md:grid-cols-3 gap-6">
            {guides.map((g, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-white rounded-2xl border border-border/50 shadow-sm p-7">
                <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center mb-5"><g.icon className="w-6 h-6 text-[#00D1FF]" /></div>
                <h3 className="font-heading text-lg font-semibold text-synapse-deep">{g.title}</h3>
                <p className="text-synapse-slate text-sm mt-2 font-body">{g.desc}</p>
                <ul className="mt-4 space-y-2">{g.items.map((it) => (<li key={it} className="flex items-start gap-2 text-sm text-synapse-slate font-body"><CheckCircle className="w-4 h-4 text-[#00D1FF] shrink-0 mt-0.5" /> {it}</li>))}</ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-synapse-linen">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-10"><span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("patientResources.formEyebrow")}</span><h2 className="font-heading text-3xl font-bold text-synapse-deep mt-3">{t("patientResources.formTitle")}</h2><p className="text-synapse-slate font-body mt-3">{t("patientResources.formDesc")}</p></div>
          <form onSubmit={submit} className="bg-white rounded-3xl border border-border/50 shadow-sm p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="font-body text-sm">{t("patientResources.nameLabel")}</Label><Input value={form.name} onChange={(e) => upd("name", e.target.value)} className="mt-1 rounded-xl" /></div>
              <div><Label className="font-body text-sm">{t("patientResources.phoneLabel")}</Label><Input value={form.phone} onChange={(e) => upd("phone", e.target.value)} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label className="font-body text-sm">{t("patientResources.emailLabel")}</Label><Input type="email" value={form.email} onChange={(e) => upd("email", e.target.value)} className="mt-1 rounded-xl" /></div>
            <div><Label className="font-body text-sm">{t("patientResources.reasonLabel")}</Label><Textarea value={form.reason} onChange={(e) => upd("reason", e.target.value)} rows={4} placeholder={t("patientResources.reasonPlaceholder")} className="mt-1 rounded-xl" /></div>
            <Button type="submit" disabled={saving} className="w-full bg-synapse-deep text-white rounded-xl font-body">{saving ? t("patientResources.saving") : t("patientResources.submit")}</Button>
          </form>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"><span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("patientResources.docsEyebrow")}</span><h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep mt-3">{t("patientResources.docsTitle")}</h2><p className="text-synapse-slate font-body mt-3">{t("patientResources.docsDesc")}</p></div>
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {[["all", t("patientResources.allCategories")], ["forms", t("patientResources.docsCategories.forms")], ["examGuides", t("patientResources.docsCategories.examGuides")], ["infoDocs", t("patientResources.docsCategories.infoDocs")]].map(([key, label]) => (
              <button key={key} onClick={() => setCat(key)} className={`px-4 py-2 rounded-full text-sm font-body transition-colors ${cat === key ? "bg-synapse-deep text-white" : "bg-white text-synapse-slate border border-border/60 hover:border-[#00D1FF]"}`}>{label}</button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {filteredDocs.map((d, i) => (
              <motion.div key={d.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 2) * 0.08 }} className="bg-white rounded-2xl border border-border/50 shadow-sm p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#00D1FF]/10 flex items-center justify-center shrink-0"><FileText className="w-6 h-6 text-[#00D1FF]" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-heading font-semibold text-synapse-deep">{d.title}</p>
                    <span className="text-[10px] bg-synapse-linen text-synapse-slate px-1.5 py-0.5 rounded font-body">{t("patientResources.formatBadge")}</span>
                    <span className="text-[10px] bg-[#00D1FF]/10 text-synapse-deep px-1.5 py-0.5 rounded font-body">{t("patientResources.freeAccess")}</span>
                  </div>
                  <p className="text-synapse-slate text-sm font-body mt-1">{d.desc}</p>
                </div>
                <Button onClick={() => downloadPatientDoc(d, locale)} variant="outline" className="rounded-xl font-body shrink-0"><Download className="w-4 h-4 mr-1.5" /> {t("patientResources.downloadBtn")}</Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}