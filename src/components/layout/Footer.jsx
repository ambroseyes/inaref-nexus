import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ArrowRight, Facebook, Linkedin, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await base44.entities.Newsletter.create({ email });
    toast({ title: "Inscription réussie", description: "Vous recevrez nos prochaines actualités." });
    setEmail("");
    setLoading(false);
  };

  return (
    <footer className="bg-synapse-deep text-white">
      {/* Newsletter Banner */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div>
              <h3 className="font-heading text-2xl font-bold">Restez informé</h3>
              <p className="text-white/60 mt-1">Recevez les dernières actualités d'INAREF dans votre boîte mail.</p>
            </div>
            <form onSubmit={handleNewsletter} className="flex gap-3 w-full lg:w-auto">
              <Input
                type="email" placeholder="Votre adresse email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full px-6 min-w-[280px]"
              />
              <Button type="submit" disabled={loading} className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-6 shrink-0">
                {loading ? "..." : "S'inscrire"} <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                <span className="text-[#00D1FF] font-heading font-bold text-xl">I</span>
              </div>
              <div>
                <span className="font-heading font-bold text-lg">INAREF</span>
                <p className="text-xs text-white/50">Neurosciences & Rééducation</p>
              </div>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle. Centre d'excellence en Afrique Centrale pour la neurologie et la réhabilitation.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-heading font-semibold text-lg mb-5">Navigation</h4>
            <ul className="space-y-3">
              {[
                { label: "Accueil", href: "/" },
                { label: "À propos", href: "/a-propos" },
                { label: "Services médicaux", href: "/services" },
                { label: "Nos médecins", href: "/medecins" },
                { label: "Actualités", href: "/actualites" },
                { label: "Contact", href: "/contact" },
              ].map((l) => (
                <li key={l.href}>
                  <Link to={l.href} className="text-white/60 hover:text-[#00D1FF] text-sm transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-heading font-semibold text-lg mb-5">Services</h4>
            <ul className="space-y-3">
              {["Neurologie Adulte", "Neurologie Pédiatrique", "Rééducation Fonctionnelle", "Médecine Gériatrique", "Kinésithérapie", "Orthophonie"].map((s) => (
                <li key={s}>
                  <Link to="/services" className="text-white/60 hover:text-[#00D1FF] text-sm transition-colors">{s}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-semibold text-lg mb-5">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
                <span className="text-white/60 text-sm">Odza, Yaoundé, Cameroun</span>
              </li>
              <li>
                <a href="tel:+237657751413" className="flex items-center gap-3 text-white/60 hover:text-[#00D1FF] text-sm transition-colors">
                  <Phone className="w-5 h-5 text-[#00D1FF] shrink-0" />
                  (+237) 657 751 413
                </a>
              </li>
              <li>
                <a href="tel:+237651681474" className="flex items-center gap-3 text-white/60 hover:text-[#00D1FF] text-sm transition-colors">
                  <Phone className="w-5 h-5 text-[#00D1FF] shrink-0" />
                  (+237) 651 681 474
                </a>
              </li>
              <li>
                <a href="mailto:admissions@inaref.com" className="flex items-center gap-3 text-white/60 hover:text-[#00D1FF] text-sm transition-colors">
                  <Mail className="w-5 h-5 text-[#00D1FF] shrink-0" />
                  admissions@inaref.com
                </a>
              </li>
            </ul>
            <div className="flex items-center gap-3 mt-6">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#00D1FF]/20 transition-colors">
                <Facebook className="w-4 h-4 text-white/70" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#00D1FF]/20 transition-colors">
                <Linkedin className="w-4 h-4 text-white/70" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#00D1FF]/20 transition-colors">
                <Twitter className="w-4 h-4 text-white/70" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/40 text-xs">© {new Date().getFullYear()} INAREF — Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <Link to="/mentions-legales" className="text-white/40 hover:text-white/70 text-xs transition-colors">Mentions légales</Link>
            <Link to="/confidentialite" className="text-white/40 hover:text-white/70 text-xs transition-colors">Confidentialité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}