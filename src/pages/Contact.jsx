import React, { useState } from "react";
import { insertContact } from "@/lib/supabaseApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Phone, Mail, MapPin, Clock, CheckCircle, Send } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import { motion } from "framer-motion";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.message) {
      toast({ title: "Champs requis", description: "Veuillez indiquer votre nom et votre message.", variant: "destructive" });
      return;
    }
    setLoading(true);
    await insertContact({ ...form, source: "Site web", status: "lead" });
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <>
      <PageBanner variant="contact">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Contact</span>
          <h1 className="font-heading text-4xl lg:text-6xl font-bold text-white mt-4">Nous contacter</h1>
          <p className="text-white/70 text-lg mt-6 font-body">Nous sommes à votre écoute. N'hésitez pas à nous contacter pour toute question.</p>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              {[
                { icon: MapPin, title: "Adresse", lines: ["Odza, Yaoundé", "Cameroun"] },
                { icon: Phone, title: "Téléphone", lines: ["(+237) 657 751 413", "(+237) 651 681 474"], links: ["tel:+237657751413", "tel:+237651681474"] },
                { icon: Mail, title: "Email", lines: ["admissions@inaref.com"], links: ["mailto:admissions@inaref.com"] },
                { icon: Clock, title: "Horaires", lines: ["Lun-Ven : 8h00 - 17h00", "Samedi : 8h00 - 13h00"] },
              ].map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-synapse-deep flex items-center justify-center shrink-0">
                    <item.icon className="w-6 h-6 text-[#00D1FF]" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-synapse-deep">{item.title}</h3>
                    {item.lines.map((line, j) => (
                      item.links ? (
                        <a key={j} href={item.links[j]} className="block text-synapse-slate hover:text-[#00D1FF] text-sm font-body transition-colors">{line}</a>
                      ) : (
                        <p key={j} className="text-synapse-slate text-sm font-body">{line}</p>
                      )
                    ))}
                  </div>
                </motion.div>
              ))}

              {/* Map */}
              <div className="rounded-2xl overflow-hidden shadow-lg h-64">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.7!2d11.55!3d3.83!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sOdza%2C+Yaound%C3%A9!5e0!3m2!1sfr!2scm!4v1"
                  width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="Localisation INAREF"
                />
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              {submitted ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-12 shadow-sm text-center">
                  <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-6">
                    <CheckCircle className="w-10 h-10 text-emerald-600" />
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-synapse-deep">Message envoyé</h2>
                  <p className="text-synapse-slate mt-4 font-body">Nous avons bien reçu votre message et vous répondrons dans les plus brefs délais.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-sm space-y-6">
                  <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-2">Envoyez-nous un message</h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <Label className="font-body text-sm font-medium text-synapse-deep">Nom *</Label>
                      <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Votre nom" className="mt-1.5 rounded-xl h-12" />
                    </div>
                    <div>
                      <Label className="font-body text-sm font-medium text-synapse-deep">Email</Label>
                      <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="email@exemple.com" className="mt-1.5 rounded-xl h-12" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <Label className="font-body text-sm font-medium text-synapse-deep">Téléphone</Label>
                      <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+237 6XX XXX XXX" className="mt-1.5 rounded-xl h-12" />
                    </div>
                    <div>
                      <Label className="font-body text-sm font-medium text-synapse-deep">Sujet</Label>
                      <Input value={form.subject} onChange={(e) => update("subject", e.target.value)} placeholder="Objet de votre message" className="mt-1.5 rounded-xl h-12" />
                    </div>
                  </div>
                  <div>
                    <Label className="font-body text-sm font-medium text-synapse-deep">Message *</Label>
                    <Textarea value={form.message} onChange={(e) => update("message", e.target.value)} placeholder="Décrivez votre demande..." rows={6} className="mt-1.5 rounded-xl" />
                  </div>
                  <Button type="submit" disabled={loading} size="lg" className="w-full bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-xl h-14 text-base font-body">
                    <Send className="w-5 h-5 mr-2" /> {loading ? "Envoi en cours..." : "Envoyer le message"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}