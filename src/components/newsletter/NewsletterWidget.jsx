import React, { useState } from "react";
import { Mail, ArrowRight, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { insertNewsletter } from "@/lib/supabaseApi";

/**
 * Compact newsletter sign-up widget for sidebars and inline sections.
 * variant="dark"  → synapse-deep background (default)
 * variant="light" → white card
 */
export default function NewsletterWidget({ variant = "dark" }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Veuillez saisir une adresse email valide.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await insertNewsletter(email);
      setDone(true);
    } catch {
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const dark = variant === "dark";

  if (done) {
    return (
      <div className={`rounded-2xl p-6 flex flex-col items-center text-center gap-3 ${dark ? "bg-synapse-deep text-white" : "bg-white border border-border/50"}`}>
        <CheckCircle className={`w-8 h-8 ${dark ? "text-[#00D1FF]" : "text-emerald-500"}`} />
        <p className={`font-heading font-semibold text-base ${dark ? "text-white" : "text-synapse-deep"}`}>Inscription confirmée !</p>
        <p className={`text-sm font-body ${dark ? "text-white/60" : "text-synapse-slate"}`}>Vous recevrez nos dernières actualités médicales.</p>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl p-6 ${dark ? "bg-synapse-deep text-white" : "bg-white border border-border/50"}`}>
      <div className="flex items-center gap-2 mb-3">
        <Mail className={`w-5 h-5 shrink-0 ${dark ? "text-[#00D1FF]" : "text-[#00D1FF]"}`} />
        <h3 className={`font-heading font-semibold text-base ${dark ? "text-white" : "text-synapse-deep"}`}>
          Restez informé
        </h3>
      </div>
      <p className={`text-sm font-body mb-5 leading-relaxed ${dark ? "text-white/60" : "text-synapse-slate"}`}>
        Recevez nos actualités médicales, événements et conseils de santé directement dans votre boîte mail.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          placeholder="Votre adresse email"
          className={`rounded-xl h-11 font-body text-sm ${
            dark
              ? "bg-white/10 border-white/20 text-white placeholder:text-white/40 focus-visible:ring-[#00D1FF]/40"
              : "border-border"
          }`}
        />
        {error && <p className="text-xs text-red-400 font-body">{error}</p>}
        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl font-body font-semibold bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep"
        >
          {loading ? "Inscription…" : <>S'inscrire <ArrowRight className="w-4 h-4 ml-1" /></>}
        </Button>
      </form>
      <p className={`text-[11px] font-body mt-3 ${dark ? "text-white/30" : "text-synapse-slate/40"}`}>
        Pas de spam. Désabonnement à tout moment.
      </p>
    </div>
  );
}