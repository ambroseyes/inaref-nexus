import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ZoomIn, Images } from "lucide-react";

const PHOTOS = [
  {
    src: "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124824.jpg",
    label: "Salle de consultation",
    category: "Locaux",
  },
  {
    src: "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124838.jpg",
    label: "Espace de rééducation",
    category: "Équipements",
  },
  {
    src: "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123938.jpg",
    label: "Plateau technique",
    category: "Équipements",
  },
  {
    src: "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123908.jpg",
    label: "Salle de kinésithérapie",
    category: "Locaux",
  },
  {
    src: "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123934.jpg",
    label: "Matériel spécialisé",
    category: "Équipements",
  },
  {
    src: "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124625.jpg",
    label: "Accueil et espaces patients",
    category: "Locaux",
  },
  {
    src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80",
    label: "Bloc neurophysiologie",
    category: "Équipements",
  },
  {
    src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80",
    label: "Salle d'imagerie",
    category: "Équipements",
  },
  {
    src: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&q=80",
    label: "Couloirs et circulation",
    category: "Locaux",
  },
];

// Mosaic layout: define col/row spans for first 9 items
const SPANS = [
  "col-span-2 row-span-2", // 0 — large
  "col-span-1 row-span-1", // 1
  "col-span-1 row-span-1", // 2
  "col-span-1 row-span-2", // 3 — tall
  "col-span-1 row-span-1", // 4
  "col-span-1 row-span-1", // 5
  "col-span-2 row-span-1", // 6 — wide
  "col-span-1 row-span-1", // 7
  "col-span-1 row-span-1", // 8
];

const CATEGORIES = ["Tous", "Locaux", "Équipements"];

export default function PhotoGallery() {
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filtered = activeCategory === "Tous" ? PHOTOS : PHOTOS.filter((p) => p.category === activeCategory);

  const openLightbox = (i) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);
  const prev = () => setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length);
  const next = () => setLightboxIndex((i) => (i + 1) % filtered.length);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
    if (e.key === "Escape") closeLightbox();
  };

  return (
    <section className="py-16 lg:py-24 bg-white" onKeyDown={handleKeyDown} tabIndex={-1}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Images className="w-5 h-5 text-[#00D1FF]" />
              <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">Visite virtuelle</span>
            </div>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep">
              Nos locaux & équipements
            </h2>
            <p className="text-synapse-slate font-body mt-2 max-w-xl">
              Découvrez nos espaces thérapeutiques modernes conçus pour votre confort et l'excellence des soins.
            </p>
          </div>
          {/* Filter pills */}
          <div className="flex gap-2 shrink-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium font-body transition-all ${
                  activeCategory === cat
                    ? "bg-synapse-deep text-white shadow-sm"
                    : "bg-synapse-linen text-synapse-slate hover:bg-synapse-deep/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Mosaic grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 auto-rows-[160px] sm:auto-rows-[200px] gap-3">
          {filtered.map((photo, i) => (
            <motion.div
              key={photo.src + activeCategory}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              className={`relative overflow-hidden rounded-2xl group cursor-pointer ${SPANS[i] || "col-span-1 row-span-1"}`}
              onClick={() => openLightbox(i)}
            >
              <img
                src={photo.src}
                alt={photo.label}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-synapse-deep/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-white text-sm font-semibold font-body leading-snug">{photo.label}</p>
                <span className="text-[#00D1FF] text-xs font-body">{photo.category}</span>
              </div>
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-4 h-4 text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            {/* Prev */}
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>

            {/* Image */}
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="max-w-4xl w-full mx-12 flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={filtered[lightboxIndex].src}
                alt={filtered[lightboxIndex].label}
                className="w-full max-h-[75vh] object-contain rounded-xl shadow-2xl"
              />
              <div className="text-center">
                <p className="text-white font-semibold font-body">{filtered[lightboxIndex].label}</p>
                <p className="text-[#00D1FF] text-sm font-body">{filtered[lightboxIndex].category}</p>
              </div>
              <p className="text-white/40 text-xs font-body">{lightboxIndex + 1} / {filtered.length}</p>
            </motion.div>

            {/* Next */}
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}