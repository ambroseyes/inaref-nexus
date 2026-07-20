import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, Clock } from "lucide-react";

const items = [
  { icon: MapPin, title: "Adresse", lines: ["Odza, Yaoundé", "Cameroun"] },
  { icon: Phone, title: "Téléphone", lines: ["(+237) 657 751 413", "(+237) 651 681 474"], links: ["tel:+237657751413", "tel:+237651681474"] },
  { icon: Clock, title: "Horaires d'ouverture", lines: ["Lundi – Vendredi : 8h00 – 17h00", "Samedi : 8h00 – 13h00", "Dimanche : Fermé"] },
];

export default function ContactMap() {
  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Nous trouver</span>
            <h2 className="font-heading text-3xl font-bold text-synapse-deep mt-3">Informations pratiques</h2>
            <div className="mt-8 space-y-6">
              {items.map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-synapse-deep flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-[#00D1FF]" />
                  </div>
                  <div>
                    <p className="font-heading font-semibold text-synapse-deep">{item.title}</p>
                    {item.lines.map((line, j) => (
                      item.links ? (
                        <a key={j} href={item.links[j]} className="block text-synapse-slate hover:text-[#00D1FF] transition-colors font-body text-sm mt-0.5">{line}</a>
                      ) : (
                        <p key={j} className="text-synapse-slate font-body text-sm mt-0.5">{line}</p>
                      )
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link to="/rendez-vous" className="inline-flex items-center gap-2 px-6 py-3 bg-synapse-deep text-white rounded-full font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
                <Phone className="w-4 h-4" /> Prendre rendez-vous
              </Link>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-xl h-80 lg:h-auto">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.8!2d11.56!3d3.84!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sOdza%2C+Yaound%C3%A9!5e0!3m2!1sfr!2scm!4v1"
              width="100%" height="100%" style={{ border: 0, minHeight: 320 }} allowFullScreen loading="lazy" title="Localisation INAREF Yaoundé"
            />
          </div>
        </div>
      </div>
    </section>
  );
}