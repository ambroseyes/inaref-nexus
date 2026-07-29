import React from "react";

// Photos réelles du centre INAREF (médiathèque de l'ancien site, URLs directes stables —
// pas les caches slider qui peuvent expirer), à la place des photos stock Unsplash.
const BASE = "https://centre.inaref.com/wp-content/uploads/2022/12/";
const BANNER_IMAGES = {
  default: BASE + "inaref-banner-01.jpg",
  doctors: BASE + "20221123_124838.jpg",
  articles: BASE + "20221123_123908.jpg",
  services: BASE + "20221123_124625.jpg",
  contact: BASE + "20221123_123934.jpg",
  faq: BASE + "20221123_123938.jpg",
  journey: BASE + "20221123_125303.jpg",
  knowledge: BASE + "20221123_125057.jpg",
  search: BASE + "20221123_123426.jpg",
  appointment: BASE + "20221123_124824.jpg",
};

export default function PageBanner({ variant = "default", children, className = "" }) {
  const img = BANNER_IMAGES[variant] || BANNER_IMAGES.default;
  return (
    <section className={`relative py-16 lg:py-24 overflow-hidden ${className}`}>
      <div className="absolute inset-0">
        <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-synapse-deep/82" />
        {/* Subtle neural spark accent */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#00D1FF]/5 via-transparent to-transparent" />
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}