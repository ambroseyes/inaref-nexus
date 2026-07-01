import React, { useEffect } from "react";
import { ExternalLink, CalendarDays } from "lucide-react";

// ✅ CONFIGURATION : Remplacez cette URL par votre lien Calendly une fois votre compte créé
// Exemple : https://calendly.com/inaref/consultation
const CALENDLY_URL = "https://calendly.com/VOTRE_COMPTE_INAREF";

const IS_CONFIGURED = !CALENDLY_URL.includes("VOTRE_COMPTE");

export default function CalendlyWidget() {
  useEffect(() => {
    if (!IS_CONFIGURED) return;
    // Inject Calendly script
    if (!document.getElementById("calendly-script")) {
      const script = document.createElement("script");
      script.id = "calendly-script";
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  if (!IS_CONFIGURED) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-dashed border-synapse-spark/30 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#00D1FF]/10 mx-auto flex items-center justify-center">
          <CalendarDays className="w-8 h-8 text-[#00D1FF]" />
        </div>
        <div>
          <h3 className="font-heading text-xl font-bold text-synapse-deep">Réservation en ligne bientôt disponible</h3>
          <p className="text-synapse-slate font-body text-sm mt-2 max-w-md mx-auto">
            Nous mettons en place un système de réservation en ligne. En attendant, utilisez le formulaire ci-dessous ou appelez-nous directement.
          </p>
        </div>
        <a
          href="https://calendly.com/signup"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs text-synapse-slate/50 hover:text-[#00D1FF] transition-colors font-body"
        >
          <ExternalLink className="w-3 h-3" /> Créer un compte Calendly
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <div
        className="calendly-inline-widget"
        data-url={`${CALENDLY_URL}?hide_gdpr_banner=1&primary_color=0a2240`}
        style={{ minWidth: 320, height: 700 }}
      />
    </div>
  );
}