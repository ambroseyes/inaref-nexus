import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ZoomIn, Images } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

const PHOTOS_SRC = [
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124824.jpg",
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80",
  "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=800&q=80",
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_124838.jpg",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800&q=80",
  "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&q=80",
  "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80",
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123938.jpg",
  "https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=800&q=80",
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123908.jpg",
  "https://centre.inaref.com/wp-content/uploads/2022/12/20221123_123934.jpg",
  "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80",
];
const CAT_KEYS = ["Équipements", "Chambres", "Environnement", "Équipements", "Chambres", "Environnement", "Équipements", "Chambres", "Environnement", "Équipements", "Chambres", "Équipements"];
const FILTER_KEYS = ["Tous", "Équipements", "Chambres", "Environnement"];

export default function PhotoGallery() {
  const { t } = useI18n();
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const labels = t("galleryCmp.labels");
  const catLabels = t("galleryCmp.categories");
  const photos = PHOTOS_SRC.map((src, i) => ({ src, label: labels[i] || "", category: CAT_KEYS[i] }));
  const filtered = activeCategory === "Tous" ? photos : photos.filter((p) => p.category === activeCategory);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prev = useCallback(() => setLightboxIndex((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length)), [filtered.length]);
  const next = useCallback(() => setLightboxIndex((i) => (i === null ? i : (i + 1) % filtered.length)), [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [lightboxIndex, prev, next, closeLightbox]);

  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2"><Images className="w-5 h-5 text-synapse-spark" /><span className="text-synapse-spark text-sm font-semibold uppercase tracking-wider font-body">{t("galleryCmp.eyebrow")}</span></div>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-synapse-deep">{t("galleryCmp.title")}</h2>
            <p className="text-synapse-slate font-body mt-2 max-w-xl">{t("galleryCmp.desc")}</p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {FILTER_KEYS.map((cat) => (
              <button key={cat} onClick={() => { setActiveCategory(cat); setLightboxIndex(null); }} className={`px-4 py-2 rounded-full text-sm font-medium font-body transition-all ${activeCategory === cat ? "bg-synapse-deep text-white shadow-xs" : "bg-synapse-linen text-synapse-slate hover:bg-synapse-deep/10"}`}>{catLabels[cat]}</button>
            ))}
          </div>
        </div>

        <div key={activeCategory} className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 [column-fill:balance]">
          {filtered.map((photo, i) => (
            <motion.div key={photo.src} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.05 }} className="mb-4 break-inside-avoid relative overflow-hidden rounded-2xl group cursor-pointer" onClick={() => setLightboxIndex(i)}>
              <img src={photo.src} alt={photo.label} className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
              <div className="absolute inset-0 bg-linear-to-t from-synapse-deep/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-white text-sm font-semibold font-body leading-snug">{photo.label}</p>
                <span className="text-synapse-spark text-xs font-body">{catLabels[photo.category]}</span>
              </div>
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><ZoomIn className="w-4 h-4 text-white" /></div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4" onClick={closeLightbox}>
            <button onClick={closeLightbox} className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"><X className="w-5 h-5 text-white" /></button>
            <button onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"><ChevronLeft className="w-6 h-6 text-white" /></button>
            <motion.div key={lightboxIndex} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }} className="max-w-4xl w-full mx-12 flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
              <img src={filtered[lightboxIndex].src} alt={filtered[lightboxIndex].label} className="w-full max-h-[75vh] object-contain rounded-xl shadow-2xl" />
              <div className="text-center"><p className="text-white font-semibold font-body">{filtered[lightboxIndex].label}</p><p className="text-synapse-spark text-sm font-body">{catLabels[filtered[lightboxIndex].category]}</p></div>
              <p className="text-white/40 text-xs font-body">{lightboxIndex + 1} / {filtered.length}</p>
            </motion.div>
            <button onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"><ChevronRight className="w-6 h-6 text-white" /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}