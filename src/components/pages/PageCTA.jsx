import React from "react";
import { Link } from "react-router-dom";
import { Phone } from "lucide-react";

export default function PageCTA({
  title,
  desc,
  primaryLabel,
  primaryTo = "/contact",
  secondaryLabel,
  secondaryHref = "tel:+237657751413",
}) {
  return (
    <section className="py-16 lg:py-20 bg-synapse-deep text-white">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="font-heading text-3xl font-bold text-white">{title}</h2>
        {desc && <p className="text-white/70 mt-4 font-body leading-relaxed">{desc}</p>}
        <div className="flex flex-wrap gap-4 justify-center mt-8">
          {primaryLabel && (
            <Link
              to={primaryTo}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#00D1FF] text-synapse-deep rounded-full font-semibold hover:bg-[#00D1FF]/90 transition-colors font-body"
            >
              {primaryLabel}
            </Link>
          )}
          {secondaryLabel && (
            <a
              href={secondaryHref}
              className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/25 text-white rounded-full hover:bg-white/10 transition-colors font-body"
            >
              <Phone className="w-4 h-4" /> {secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}