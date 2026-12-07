import React, { useState, useEffect } from "react";
import { insertAppointment, getServices, getTherapistsForServiceRdv, getTherapists } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle, Phone, Clock, MapPin } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";
import useSEO from "@/hooks/useSEO";

const FALLBACK_SERVICES = [
  "Consultations externes", "Soins infirmiers", "Neurologie Adulte - Consultation",
  "Neuromodulation", "Neurologie Pédiatrique - Consultation", "Kinésithérapie adulte et gériatrique",
  "Kinésithérapie pédiatrique", "Psychomotricité", "Orthophonie", "Mécanothérapie"
];

export default function Appointment() {
  const { t } = useI18n();
  useSEO({ title: t("appointment.seo.title"), description: t("appointment.seo.description"), canonical: "/rendez-vous" });
  const urlParams = new URLSearchParams(window.location.search);
  const prefillService = urlParams.get("service") || "";
  const prefillTherapistId = urlParams.get("therapist_id") || "";
  const prefillTherapistName = urlParams.get("therapist_name") || "";

  const [form, setForm] = useState({
    civility: "", patient_name: "", patient_email: "", patient_phone: "",
    service_id: "", service: prefillService, therapist_id: prefillTherapistId,
    preferred_date: "", preferred_time_slot: "", website: "",
    notes: prefillTherapistName ? `${t("appointment.therapist")}: ${prefillTherapistName}` : "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [allTherapists, setAllTherapists] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    getServices().then((d) => setServices(d || [])).catch(() => {});
    getTherapists().then((d) => setAllTherapists(d || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.service_id) { setTherapists([]); return; }
    getTherapistsForServiceRdv(form.service_id).then((d) => setTherapists(d || [])).catch(() => setTherapists([]));
  }, [form.service_id]);

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_name || !form.patient_phone || (!form.service_id && !form.service)) {
      toast({ title: t("ui.requiredTitle"), description: t("appointment.requiredDesc"), variant: "destructive" });
      return;
    }
    setLoading(true);
    const payload = {
      patient_name: form.patient_name.trim(), patient_phone: form.patient_phone.trim(),
      patient_email: form.patient_email?.trim() || null, civility: form.civility || null,
      service: form.service || form.service_id || "", service_id: form.service_id || null,
      therapist_id: form.therapist_id || null, preferred_date: form.preferred_date || null,
      preferred_time_slot: form.preferred_time_slot || null, notes: form.notes?.trim() || null,
      website: form.website,
    };
    try {
      await insertAppointment(payload);
      setSubmitted(true);
    } catch (err) {
      toast({ title: t("appointment.errorTitle"), description: err.message || t("appointment.errorDesc"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-synapse-linen">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-md mx-auto px-6">
          <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-6"><CheckCircle className="w-10 h-10 text-emerald-600" /></div>
          <h2 className="font-heading text-3xl font-bold text-synapse-deep">{t("appointment.sentTitle")}</h2>
          <p className="text-synapse-slate text-lg mt-4 font-body">{t("appointment.sentDesc")}</p>
          <a href="tel:+237657751413"><Button variant="outline" className="mt-6 rounded-full font-body"><Phone className="w-4 h-4 mr-2" /> {t("appointment.callConfirm")}</Button></a>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <PageBanner variant="appointment">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("appointment.eyebrow")}</span>
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white mt-4">{t("appointment.title")}</h1>
          <p className="text-white/70 text-lg mt-4 font-body">{t("appointment.desc")}</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-synapse-linen">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-xs space-y-6">
              {/* Piège à robots : invisible et hors navigation clavier ; un humain ne le remplit jamais. */}
              <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                <label>Ne pas remplir<input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} /></label>
              </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.civility")}</Label>
                    <Select onValueChange={(v) => update("civility", v)}>
                      <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder={t("appointment.selectPlaceholder")} /></SelectTrigger>
                      <SelectContent>
                        {/* value = enum Prisma (sans point) ; label = forme française affichée à l'utilisateur */}
                        {[
                          { value: "M", label: "M." },
                          { value: "Mme", label: "Mme" },
                          { value: "Mx", label: "Mx" },
                          { value: "Mlle", label: "Mlle" },
                          { value: "Dr", label: "Dr." },
                          { value: "Prof", label: "Prof." },
                        ].map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.fullName")}</Label>
                    <Input value={form.patient_name} onChange={(e) => update("patient_name", e.target.value)} placeholder={t("appointment.fullNamePlaceholder")} className="mt-1.5 rounded-xl h-12" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.email")}</Label>
                    <Input type="email" value={form.patient_email} onChange={(e) => update("patient_email", e.target.value)} placeholder="email@exemple.com" className="mt-1.5 rounded-xl h-12" />
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.phone")}</Label>
                    <Input value={form.patient_phone} onChange={(e) => update("patient_phone", e.target.value)} placeholder={t("appointment.phonePlaceholder")} className="mt-1.5 rounded-xl h-12" />
                  </div>
                </div>
                <div>
                  <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.service")}</Label>
                  <Select onValueChange={(v) => { const svc = services.find((s) => s.id === v); update("service_id", v); update("service", svc?.name || v); update("therapist_id", ""); }} defaultValue={form.service_id || undefined}>
                    <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder={prefillService || t("appointment.servicePlaceholder")} /></SelectTrigger>
                    <SelectContent>{(services.length > 0 ? services : FALLBACK_SERVICES.map((s) => ({ id: s, name: s }))).map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.therapist")} <span className="text-gray-400 font-normal">{t("appointment.therapistOptional")}</span></Label>
                  {form.service_id && therapists.length === 0 ? (
                    <p className="mt-1.5 text-xs text-synapse-slate font-body py-3 px-3 bg-synapse-linen rounded-xl">{t("appointment.noTherapist")}</p>
                  ) : (
                    <Select onValueChange={(v) => update("therapist_id", v)} defaultValue={prefillTherapistId || undefined}>
                      <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder={prefillTherapistName || t("appointment.noPref")} /></SelectTrigger>
                      <SelectContent>{(form.service_id ? therapists : allTherapists).map((th) => <SelectItem key={th.id} value={th.id}>{th.title ? `${th.title} ` : ""}{th.full_name || th.name}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.date")}</Label>
                    <Input type="date" value={form.preferred_date} onChange={(e) => update("preferred_date", e.target.value)} className="mt-1.5 rounded-xl h-12" />
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.timeSlot")}</Label>
                    <Select onValueChange={(v) => update("preferred_time_slot", v)}>
                      <SelectTrigger className="mt-1.5 rounded-xl h-12"><SelectValue placeholder={t("appointment.timeSlotPlaceholder")} /></SelectTrigger>
                      <SelectContent>{["08h-09h", "09h-10h", "10h-11h", "11h-12h", "14h-15h", "15h-16h", "16h-17h"].map((slot) => <SelectItem key={slot} value={slot}>{slot}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="font-body text-sm font-medium text-synapse-deep">{t("appointment.notes")}</Label>
                  <Textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder={t("appointment.notesPlaceholder")} rows={4} className="mt-1.5 rounded-xl" />
                </div>
                <Button type="submit" disabled={loading} size="lg" className="w-full bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-xl h-14 text-base font-body">{loading ? t("ui.sending") : t("appointment.submit")}</Button>
              </form>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-xs">
                <h3 className="font-heading text-lg font-semibold text-synapse-deep mb-4">{t("appointment.infoTitle")}</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3"><Phone className="w-5 h-5 text-synapse-spark shrink-0 mt-0.5" /><div><p className="text-sm font-medium text-synapse-deep font-body">{t("appointment.infoPhone")}</p><a href="tel:+237657751413" className="text-sm text-synapse-slate hover:text-synapse-spark font-body">(+237) 657 751 413</a></div></div>
                  <div className="flex items-start gap-3"><Clock className="w-5 h-5 text-synapse-spark shrink-0 mt-0.5" /><div><p className="text-sm font-medium text-synapse-deep font-body">{t("appointment.infoHours")}</p><p className="text-sm text-synapse-slate font-body">{t("appointment.infoHours1")}</p><p className="text-sm text-synapse-slate font-body">{t("appointment.infoHours2")}</p></div></div>
                  <div className="flex items-start gap-3"><MapPin className="w-5 h-5 text-synapse-spark shrink-0 mt-0.5" /><div><p className="text-sm font-medium text-synapse-deep font-body">{t("appointment.infoAddress")}</p><p className="text-sm text-synapse-slate font-body">{t("appointment.infoAddressVal")}</p></div></div>
                </div>
              </div>
              <div className="bg-synapse-deep rounded-2xl p-6 text-white">
                <h3 className="font-heading text-lg font-semibold mb-2">{t("appointment.emergencyTitle")}</h3>
                <p className="text-white/70 text-sm font-body mb-4">{t("appointment.emergencyDesc")}</p>
                <a href="tel:+237657751413"><Button className="w-full bg-synapse-spark hover:bg-synapse-spark/90 text-synapse-deep font-semibold rounded-xl font-body"><Phone className="w-4 h-4 mr-2" /> {t("appointment.emergencyCall")}</Button></a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}