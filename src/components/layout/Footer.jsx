import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import { Facebook, Linkedin, Twitter } from "@/components/icons/SocialIcons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { insertNewsletter } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { useI18n } from "@/i18n/I18nContext";

const LOGO = "https://centre.inaref.com/wp-content/uploads/2022/12/sans-fond.png";

export default function Footer() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: t("footer.newsletter.invalid"), description: t("footer.newsletter.invalidDesc"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await insertNewsletter(email);
      toast({ title: t("footer.newsletter.successTitle"), description: t("footer.newsletter.successDesc") });
      setEmail("");
    } catch {
      toast({ title: t("footer.newsletter.errorTitle"), description: t("footer.newsletter.errorDesc"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const year = new Date().getFullYear();
  const services = t("footer.services");
  const linksColA = [
    { label: t("footer.links.institution"), path: "/a-propos" },
    { label: t("footer.links.training"), path: "/centre-de-formation" },
    { label: t("nav.researchInnovation"), path: "/recherche-et-innovation" },
    { label: t("footer.links.team"), path: "/medecins" },
    { label: t("footer.links.gallery"), path: "/gallery" },
    { label: t("footer.links.careers"), path: "/careers" },
    { label: t("footer.links.testimonials"), path: "/temoignages" },
    { label: t("footer.links.lifeAtCenter"), path: "/vie-au-centre" },
    { label: t("footer.links.partners"), path: "/partenaires" },
  ];
  const linksColB = [
    { label: t("footer.links.appointment"), path: "/rendez-vous" },
    { label: t("footer.links.patientResources"), path: "/patient-resources" },
    { label: t("footer.links.research"), path: "/research" },
    { label: t("footer.links.news"), path: "/actualites" },
    { label: t("footer.links.patientRights"), path: "/patient-rights" },
    { label: t("footer.links.sitemap"), path: "/sitemap" },
    { label: t("footer.links.contact"), path: "/contact" },
  ];

  return (
    <footer className="bg-synapse-deep text-white">
      {/* Newsletter strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-heading text-xl font-bold">{t("footer.newsletter.title")}</h3>
            <p className="text-white/60 text-sm font-body mt-1">{t("footer.newsletter.desc")}</p>
          </div>
          <form onSubmit={handleNewsletter} className="flex gap-3 w-full lg:w-auto">
            <Input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder={t("footer.newsletter.placeholder")}
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-full h-11 w-full lg:w-72 font-body"
            />
            <Button type="submit" disabled={loading} className="bg-synapse-spark hover:bg-synapse-spark/90 text-synapse-deep font-semibold rounded-full px-6 h-11 shrink-0 font-body">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <img src={LOGO} alt="INAREF" className="h-12 w-auto object-contain brightness-200 mb-5" onError={(e) => e.target.style.display = 'none'} />
            <p className="text-white/60 text-sm leading-relaxed font-body max-w-xs">{t("footer.brand.desc")}</p>
            <div className="flex items-center gap-3 mt-6">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-synapse-spark/20 transition-colors">
                <Facebook className="w-4 h-4 text-white/70" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-synapse-spark/20 transition-colors">
                <Linkedin className="w-4 h-4 text-white/70" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-synapse-spark/20 transition-colors">
                <Twitter className="w-4 h-4 text-white/70" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-5">{t("footer.servicesTitle")}</h4>
            <ul className="space-y-2.5">
              {services.map((s) => (
                <li key={s}><Link to="/services" className="text-white/60 text-sm hover:text-synapse-spark transition-colors font-body">{s}</Link></li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h4 className="font-heading font-semibold text-white mb-5">{t("footer.linksTitle")}</h4>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
              <ul className="space-y-2.5">
                {linksColA.map((item) => (
                  <li key={item.path}><Link to={item.path} className="text-white/60 text-sm hover:text-synapse-spark transition-colors font-body">{item.label}</Link></li>
                ))}
              </ul>
              <ul className="space-y-2.5">
                {linksColB.map((item) => (
                  <li key={item.path}><Link to={item.path} className="text-white/60 text-sm hover:text-synapse-spark transition-colors font-body">{item.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-5">{t("footer.contactTitle")}</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-synapse-spark shrink-0 mt-0.5" />
                <span className="text-white/60 text-sm font-body">{t("footer.contact.address")}<br />{t("footer.contact.country")}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-synapse-spark shrink-0 mt-0.5" />
                <div>
                  <a href="tel:+237657751413" className="block text-white/60 text-sm hover:text-synapse-spark transition-colors font-body">(+237) 657 751 413</a>
                  <a href="tel:+237651681474" className="block text-white/60 text-sm hover:text-synapse-spark transition-colors font-body">(+237) 651 681 474</a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-synapse-spark shrink-0 mt-0.5" />
                <a href="mailto:admissions@inaref.com" className="text-white/60 text-sm hover:text-synapse-spark transition-colors font-body">admissions@inaref.com</a>
              </li>
            </ul>
            <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-white/40 font-body uppercase tracking-wider mb-1">{t("footer.contact.hoursLabel")}</p>
              <p className="text-white/70 text-sm font-body">{t("footer.contact.hours1")}</p>
              <p className="text-white/70 text-sm font-body">{t("footer.contact.hours2")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <p className="text-white/40 text-xs font-body">{t("footer.bottom.copyright", { year })}</p>
            <span className="hidden sm:block text-white/20">·</span>
            <p className="text-white/30 text-xs font-body">
              {t("footer.bottom.madeBy")}{" "}
              <a href="https://dyvixitsolutions.com" target="_blank" rel="noreferrer" className="text-synapse-spark/60 hover:text-synapse-spark transition-colors underline underline-offset-2">
                D'Yvix IT Solutions
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 justify-center">
            <Link to="/plateau-technique" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.technicalPlatform")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/qualite-securite" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.quality")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/accessibilite" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.accessibility")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/acces" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.access")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/publications" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.publications")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/mentions-legales" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.legal")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/patient-rights" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.patientRights")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/sitemap" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.sitemap")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/contact" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.contact")}</Link>
            <span className="text-white/20">·</span>
            <Link to="/admin" className="text-white/40 text-xs hover:text-white/70 transition-colors font-body">{t("footer.bottom.admin")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}