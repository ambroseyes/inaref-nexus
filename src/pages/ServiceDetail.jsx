import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ChevronRight, Calendar, Phone, ArrowLeft, ArrowRight, CheckCircle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import PageBanner from "@/components/layout/PageBanner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import useSEO from "@/hooks/useSEO";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServicePractitioners from "@/components/service/ServicePractitioners";

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.MedicalService.get(id).then((s) => {
      setService(s);
      if (s.department) {
        base44.entities.MedicalService.filter({ department: s.department }, "order", 6).then((r) => {
          setRelated(r.filter((x) => x.id !== s.id).slice(0, 4));
        });
      }
      setLoading(false);
    });
  }, [id]);

  useSEO({
    title: service ? `${service.title} — ${service.department}` : "Service médical",
    description: service?.description || `Découvrez notre service ${service?.title || ""} au sein du département ${service?.department || ""} de l'INAREF, Yaoundé.`,
    canonical: service ? `/services/${id}` : "/services",
  });

  const serviceJsonLd = service ? {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    "name": service.title,
    "description": service.description,
    "procedureType": service.department,
    "performer": { "@type": "MedicalOrganization", "name": "INAREF", "url": "https://inaref.com" },
  } : null;

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" /></div>;
  if (!service) return <div className="text-center py-20 font-body">Service non trouvé.</div>;

  return (
    <>
      {serviceJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />}
      <BreadcrumbJsonLd items={[
        { name: "Accueil", url: "/" },
        { name: "Services", url: "/services" },
        { name: service.title, url: `/services/${id}` },
      ]} />
      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body flex-wrap">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/services" className="hover:text-synapse-deep">Services</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">{service.title}</span>
        </div>
      </div>

      {/* Hero */}
      <PageBanner variant="services">
        <div className="max-w-4xl mx-auto px-6">
          <p className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body mb-3">{service.department}</p>
          <h1 className="font-heading text-3xl lg:text-5xl font-bold text-white leading-tight">{service.title}</h1>
          {service.description && (
            <p className="text-white/70 text-xl mt-6 leading-relaxed font-body max-w-2xl">{service.description}</p>
          )}
          <div className="flex gap-4 mt-10">
            <Link to="/rendez-vous">
              <Button className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-6 font-body">
                <Calendar className="w-4 h-4 mr-2" /> Prendre rendez-vous
              </Button>
            </Link>
            <a href="tel:+237657751413">
              <Button variant="outline" className="border-white/25 text-white hover:bg-white/10 rounded-full px-6 font-body">
                <Phone className="w-4 h-4 mr-2" /> Appeler
              </Button>
            </a>
          </div>
        </div>
      </PageBanner>

      {/* Content */}
      <section className="py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              {service.image_url && (
                <div className="rounded-2xl overflow-hidden shadow-lg mb-10">
                  <img src={service.image_url} alt={service.title} className="w-full aspect-video object-cover" />
                </div>
              )}
              {service.full_content ? (
                <div className="prose prose-lg max-w-none font-body text-synapse-slate prose-headings:font-heading prose-headings:text-synapse-deep prose-a:text-[#00D1FF]">
                  <ReactMarkdown>{service.full_content}</ReactMarkdown>
                </div>
              ) : service.description ? (
                <p className="text-synapse-slate font-body text-lg leading-relaxed">{service.description}</p>
              ) : null}

              {service.conditions_treated && (
                <div className="mt-10">
                  <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-5">Pathologies prises en charge</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {service.conditions_treated.split(",").map((cond, i) => (
                      <div key={i} className="flex items-start gap-2 p-3 bg-synapse-linen rounded-xl">
                        <CheckCircle className="w-4 h-4 text-[#00D1FF] shrink-0 mt-0.5" />
                        <span className="text-sm text-synapse-slate font-body">{cond.trim()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <ServicePractitioners serviceId={service.id} serviceTitle={service.title} />
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <div className="bg-synapse-linen rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-synapse-deep mb-4">Prendre rendez-vous</h3>
                <p className="text-synapse-slate text-sm font-body mb-5">Consultez l'un de nos spécialistes pour une prise en charge personnalisée.</p>
                <Link to="/rendez-vous">
                  <Button className="w-full bg-synapse-deep text-white rounded-xl font-body">
                    <Calendar className="w-4 h-4 mr-2" /> Demander un RDV
                  </Button>
                </Link>
              </div>
              <div className="bg-white border border-border/50 rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-synapse-deep mb-4">Contact</h3>
                <div className="space-y-3">
                  <a href="tel:+237657751413" className="flex items-center gap-2 text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm">
                    <Phone className="w-4 h-4 text-[#00D1FF]" /> (+237) 657 751 413
                  </a>
                  <a href="tel:+237651681474" className="flex items-center gap-2 text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm">
                    <Phone className="w-4 h-4 text-[#00D1FF]" /> (+237) 651 681 474
                  </a>
                </div>
              </div>
              {related.length > 0 && (
                <div className="bg-white border border-border/50 rounded-2xl p-6">
                  <h3 className="font-heading font-semibold text-synapse-deep mb-4">Services connexes</h3>
                  <div className="space-y-2">
                    {related.map((r) => (
                      <Link key={r.id} to={`/services/${r.id}`} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0 hover:text-[#00D1FF] transition-colors group">
                        <span className="text-sm text-synapse-slate group-hover:text-[#00D1FF] font-body">{r.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-synapse-slate/40 group-hover:text-[#00D1FF]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <Link to="/services" className="inline-flex items-center gap-1 text-synapse-slate hover:text-synapse-deep transition-colors font-body text-sm">
                <ArrowLeft className="w-3.5 h-3.5" /> Retour aux services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section for SEO/AEO */}
      <section className="py-12 lg:py-16 bg-synapse-linen">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-8">
            <HelpCircle className="w-6 h-6 text-[#00D1FF]" />
            <h2 className="font-heading text-2xl font-bold text-synapse-deep">Questions fréquentes</h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {[
              {
                q: `Comment fonctionne la prise en charge pour ${service.title} ?`,
                a: `La prise en charge commence par une consultation initiale avec un médecin sénior qui évalue votre situation. Un protocole de soins personnalisé est ensuite défini, incluant éventuellement ${service.title}. Notre approche pluridisciplinaire garantit une prise en charge globale et cohérente.`
              },
              {
                q: `Faut-il une ordonnance pour accéder à ce service ?`,
                a: "Une ordonnance de votre médecin traitant ou spécialiste est recommandée mais pas toujours obligatoire. Contactez notre secrétariat au (+237) 657 751 413 pour vérifier les prérequis selon votre situation."
              },
              {
                q: `Quelle est la durée d'une séance ?`,
                a: "La durée varie selon le service et le protocole défini. En général, les séances de rééducation durent entre 30 et 60 minutes. Les consultations médicales durent entre 30 et 45 minutes."
              },
              {
                q: "Ce service est-il pris en charge par les assurances ?",
                a: "La prise en charge dépend de votre assureur. Nous vous conseillons de vérifier votre contrat au préalable. Nous acceptons plusieurs modes de paiement : espèces, MTN MoMo, Orange Money et virement bancaire."
              },
            ].map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="bg-white rounded-2xl border border-border/50 shadow-sm px-6">
                <AccordionTrigger className="text-left font-heading font-semibold text-synapse-deep hover:no-underline py-5 text-base">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-synapse-slate font-body pb-5 leading-relaxed text-sm">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-8 text-center">
            <Link to="/faq" className="inline-flex items-center gap-1.5 text-[#00D1FF] text-sm font-medium font-body hover:underline">
              Voir toutes les questions fréquentes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}