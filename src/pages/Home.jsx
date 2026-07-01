import React from "react";
import HeroSection from "@/components/home/HeroSection";
import ServicesPreview from "@/components/home/ServicesPreview";
import AboutPreview from "@/components/home/AboutPreview";
import PatientPathway from "@/components/home/PatientPathway";
import NewsPreview from "@/components/home/NewsPreview";
import CTASection from "@/components/home/CTASection";
import StatsStrip from "@/components/home/StatsStrip";
import FeaturedDoctors from "@/components/home/FeaturedDoctors";

export default function Home() {
  return (
    <>
      <HeroSection />
      <StatsStrip />
      <ServicesPreview />
      <AboutPreview />
      <PatientPathway />
      <FeaturedDoctors />
      <NewsPreview />
      <CTASection />
    </>
  );
}