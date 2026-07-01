import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Calendar, Phone, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.MedicalService.get(id).then((s) => {
      setService(s);
      base44.entities.MedicalService.filter({ department: s.department }, "order", 6).then((r) => {
        setRelated(r.filter((x) => x.id !== s.id).slice(0, 3));
      });
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" /></div>;
  if (!service) return <div className="text-center py-20 font-body">Service non trouvé.</div>;

  return (
    <>
      {/* Breadcrumb */}
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/services" className="hover:text-synapse-deep">Services</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium">{service.title}</span>
        </div>
      </div>

      {/* Header */}
      <section className="bg-synapse-deep py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-6">
          <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{service.department}</span>
          <h1 className="font-heading text-3xl lg:text-5xl font-bold text-white mt-4">{service.title}</h1>
          {service.description && <p className="text-white/70 text-lg mt-6 font-body">{service.description}</p>}
        </div>
      </section>

      {/* Content */}
      <section className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-6">
          {service.image_url && (
            <div className="rounded-2xl overflow-hidden mb-12 shadow-lg">
              <img src={service.image_url} alt={service.title} className="w-full h-[400px] object-cover" />
            </div>
          )}
          {service.full_content && (
            <div className="prose prose-lg max-w-none font-body text-synapse-slate">
              <ReactMarkdown>{service.full_content}</ReactMarkdown>
            </div>
          )}
          {service.conditions_treated && (
            <div className="mt-12 p-8 bg-synapse-linen rounded-2xl">
              <h3 className="font-heading text-xl font-semibold text-synapse-deep mb-4">Pathologies prises en charge</h3>
              <p className="text-synapse-slate font-body leading-relaxed">{service.conditions_treated}</p>
            </div>
          )}

          {/* CTA */}
          <div className="mt-12 flex flex-col sm:flex-row gap-4">
            <Link to="/rendez-vous">
              <Button size="lg" className="bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-full px-8 font-body">
                <Calendar className="w-5 h-5 mr-2" /> Prendre rendez-vous
              </Button>
            </Link>
            <a href="tel:+237657751413">
              <Button size="lg" variant="outline" className="rounded-full px-8 font-body">
                <Phone className="w-5 h-5 mr-2" /> Appeler
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-16 bg-synapse-linen">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-8">Services associés</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link key={r.id} to={`/services/${r.id}`} className="group block bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all">
                  <h3 className="font-heading text-lg font-semibold text-synapse-deep group-hover:text-[#00D1FF] transition-colors">{r.title}</h3>
                  <p className="text-synapse-slate text-sm mt-2 line-clamp-2 font-body">{r.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}