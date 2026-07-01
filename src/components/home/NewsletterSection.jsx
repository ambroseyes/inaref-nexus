import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Mail, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setLoading(true);
    try {
      await base44.entities.Newsletter.create({ email, is_active: true });
      setDone(true);
      setEmail("");
      toast({ title: "Inscription confirmée !", description: "Vous recevrez nos prochaines actualités médicales." });
    } catch {
      toast({ title: "Erreur", description: "Cette adresse est peut-être déjà inscrite.", variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <section className="py-16 lg:py-20 bg-synapse-deep relative overflow-hidden">
      {/* Decorative glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#00D1FF]/8 rounded-full blur-3xl" />
      </div>
      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#00D1FF]/15 mb-6">
            <Mail className="w-7 h-7 text-[#00D1FF]" />
          </div>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-4">
            Restez connecté à l'actualité médicale
          </h2>
          <p className="text-white/60 font-body text-lg mb-8 max-w-xl mx-auto">
            Recevez nos dernières actualités, avancées en neurosciences, conseils santé et événements directement dans votre boîte mail.
          </p>

          {done ? (
            <div className="inline-flex items-center gap-3 bg-[#00D1FF]/15 border border-[#00D1FF]/30 rounded-2xl px-8 py-5">
              <CheckCircle className="w-6 h-6 text-[#00D1FF]" />
              <span className="text-white font-body font-medium">Vous êtes inscrit(e) — merci !</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Votre adresse email"
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full h-12 flex-1 font-body"
              />
              <Button
                type="submit"
                disabled={loading}
                className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full h-12 px-7 shrink-0 font-body"
              >
                {loading ? "..." : <><ArrowRight className="w-4 h-4 mr-1.5" /> S'inscrire</>}
              </Button>
            </form>
          )}

          <p className="text-white/30 text-xs font-body mt-4">
            Pas de spam. Désinscription possible à tout moment.
          </p>
        </motion.div>
      </div>
    </section>
  );
}