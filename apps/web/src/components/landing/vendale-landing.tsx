"use client";

import {
  FAQSection,
  FinalCTASection,
  HeroSection,
  HowItWorksSection,
  PricingSection,
  ResultsMetricsSection,
  SolutionSection,
  TestimonialsSection,
  UseCasesSection,
} from "@/components/landing";

export function VendaleLanding() {
  return (
    <>
      <HeroSection />
      <SolutionSection />
      <HowItWorksSection />
      <UseCasesSection />
      <TestimonialsSection />
      <ResultsMetricsSection />
      <PricingSection />
      <FAQSection />
      <FinalCTASection />
    </>
  );
}
