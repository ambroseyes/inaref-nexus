import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar, Phone, ArrowRight } from "lucide-react";

const BUILDING_IMG = "https://media.base44.com/images/public/6a44ed7a6016dad9508cd474/4414017c2_generated_0c645c69.png";

export default function CTASection() {
  return (
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0">
        <img src={BUILDING_IMG} alt="Centre INAREF Yaoundé" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-synapse-deep/90" />
      </div>
      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <h2 className="font-heading text-3xl lg:text-5xl font-bold text-white leading-tight">
          Commencez votre parcours<br />de soins dès aujourd'hui
        </h2>
        <p className="text-white/70 text-lg mt-6 max-w-2xl mx-auto font-body">
          Nos spécialistes vous accompagnent à chaque étape, de la consultation initiale à la réadaptation complète. Prenez rendez-vous pour une évaluation personnalisée.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
          <Link to="/rendez-vous">
            <Button size="lg" className="bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-synapse-deep font-semibold rounded-full px-8 h-14 text-base">
              <Calendar className="w-5 h-5 mr-2" /> Prendre rendez-vous
            </Button>
          </Link>
          <a href="tel:+237657751413">
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-14 text-base">
              <Phone className="w-5 h-5 mr-2" /> Appeler maintenant
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}