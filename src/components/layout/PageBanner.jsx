import React from "react";

const BANNER_IMAGES = {
  default: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1600&q=80",
  doctors: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1600&q=80",
  articles: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1600&q=80",
  services: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=1600&q=80",
  contact: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=1600&q=80",
  faq: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1600&q=80",
  journey: "https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=1600&q=80",
  knowledge: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1600&q=80",
  search: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1600&q=80",
  appointment: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1600&q=80",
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