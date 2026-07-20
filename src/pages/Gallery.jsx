import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Images } from "lucide-react";
import useSEO from "@/hooks/useSEO";
import PageBanner from "@/components/layout/PageBanner";
import PhotoGallery from "@/components/medicalcenter/PhotoGallery";

export default function Gallery() {
  useSEO({ title: "Galerie — Nos locaux & équipements | INAREF", description: "Visite virtuelle du centre INAREF : équipements médicaux modernes, salles de rééducation et espaces patients.", canonical: "/gallery" });
  return (
    <>
      <PageBanner variant="services">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-white/60 text-sm font-body mb-3">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Galerie</span>
          </div>
          <div className="flex items-center gap-3">
            <Images className="w-7 h-7 text-[#00D1FF]" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">Galerie</h1>
          </div>
          <p className="text-white/70 text-lg mt-4 font-body max-w-2xl">Découvrez nos espaces thérapeutiques modernes, conçus pour votre confort et l'excellence des soins.</p>
        </div>
      </PageBanner>
      <PhotoGallery />
    </>
  );
}