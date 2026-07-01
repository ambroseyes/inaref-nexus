import React from "react";
import useSEO from "@/hooks/useSEO";
import HeroSection from "@/components/home/HeroSection";
import ServicesPreview from "@/components/home/ServicesPreview";
import AboutPreview from "@/components/home/AboutPreview";
import PatientPathway from "@/components/home/PatientPathway";
import NewsPreview from "@/components/home/NewsPreview";
import CTASection from "@/components/home/CTASection";
import StatsStrip from "@/components/home/StatsStrip";
import FeaturedDoctors from "@/components/home/FeaturedDoctors";
import NewsletterSection from "@/components/home/NewsletterSection";

const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["MedicalOrganization", "Organization"],
      "@id": "https://inaref.com/#organization",
      "name": "INAREF — Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle",
      "url": "https://inaref.com",
      "logo": "https://centre.inaref.com/wp-content/uploads/2022/12/sans-fond.png",
      "telephone": "+237657751413",
      "email": "admissions@inaref.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Odza",
        "addressLocality": "Yaoundé",
        "addressCountry": "CM"
      },
      "openingHours": ["Mo-Fr 08:00-17:00", "Sa 08:00-13:00"],
      "medicalSpecialty": ["Neurology", "PhysicalTherapy", "Pediatrics", "Geriatrics", "Rehabilitation"],
      "sameAs": ["https://centre.inaref.com"],
    },
    {
      "@type": "WebSite",
      "@id": "https://inaref.com/#website",
      "url": "https://inaref.com",
      "name": "INAREF",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://inaref.com/recherche?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function Home() {
  useSEO({
    title: "INAREF — Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle",
    description: "Centre de référence en neurosciences et rééducation fonctionnelle à Yaoundé, Cameroun. Neurologie adulte & pédiatrique, rééducation, kinésithérapie. RDV : (+237) 657 751 413.",
    canonical: "/",
    jsonLd: orgJsonLd,
  });

  return (
    <>
      <HeroSection />
      <StatsStrip />
      <ServicesPreview />
      <AboutPreview />
      <PatientPathway />
      <FeaturedDoctors />
      <NewsPreview />
      <NewsletterSection />
      <CTASection />
    </>
  );
}