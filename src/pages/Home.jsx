import React from "react";
import HeroSection from "@/components/home/HeroSection";
import ServicesPreview from "@/components/home/ServicesPreview";
import AboutPreview from "@/components/home/AboutPreview";
import PatientPathway from "@/components/home/PatientPathway";
import NewsPreview from "@/components/home/NewsPreview";
import CTASection from "@/components/home/CTASection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <ServicesPreview />
      <AboutPreview />
      <PatientPathway />
      <NewsPreview />
      <CTASection />
    </>
  );
}