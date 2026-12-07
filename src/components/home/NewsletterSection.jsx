import React, { useState } from "react";
import { insertNewsletter } from "@/lib/api";
import { Mail, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

export default function NewsletterSection() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setLoading(true);
    try {
      await insertNewsletter(email);
      setDone(true);
      setEmail("");
      toast({ title: t("home.newsletter.successTitle"), description: t("home.newsletter.successDesc") });
    } catch {
      toast({ title: t("home.newsletter.errorTitle"), description: t("home.newsletter.errorDesc"), variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <section className="py-16 lg:py-20 bg-synapse-deep relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-synapse-spark/8 rounded-full blur-3xl" />
      </div>
      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-synapse-spark/15 mb-6">
            <Mail className="w-7 h-7 text-synapse-spark" />
          </div>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-4">{t("home.newsletter.title")}</h2>
          <p className="text-white/60 font-body text-lg mb-8 max-w-xl mx-auto">{t("home.newsletter.desc")}</p>

          {done ? (
            <div className="inline-flex items-center gap-3 bg-synapse-spark/15 border border-synapse-spark/30 rounded-2xl px-8 py-5">
              <CheckCircle className="w-6 h-6 text-synapse-spark" />
              <span className="text-white font-body font-medium">{t("home.newsletter.done")}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("home.newsletter.placeholder")}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full h-12 flex-1 font-body"
              />
              <Button
                type="submit"
                disabled={loading}
                className="bg-synapse-spark hover:bg-synapse-spark/90 text-synapse-deep font-semibold rounded-full h-12 px-7 shrink-0 font-body"
              >
                {loading ? "..." : <><ArrowRight className="w-4 h-4 mr-1.5" /> {t("home.newsletter.button")}</>}
              </Button>
            </form>
          )}

          <p className="text-white/30 text-xs font-body mt-4">{t("home.newsletter.note")}</p>
        </motion.div>
      </div>
    </section>
  );
}