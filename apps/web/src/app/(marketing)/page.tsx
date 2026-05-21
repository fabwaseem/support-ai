import { JsonLd } from "@/components/json-ld";
import { VendaleLanding } from "@/components/landing";
import { BRAND } from "@/lib/brand";
import { allFaqItems } from "@/lib/faq-content";
import {
  faqPageJsonLd,
  organizationJsonLd,
  siteMetadata,
  softwareApplicationJsonLd,
} from "@/lib/seo";

export const metadata = {
  ...siteMetadata(),
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
  },
};

export default function LandingPage() {
  const jsonLd = [
    softwareApplicationJsonLd(),
    organizationJsonLd(),
    faqPageJsonLd(
      allFaqItems.map((item) => ({ question: item.q, answer: item.a })),
    ),
  ];

  return (
    <>
      <JsonLd id="landing-json-ld" data={jsonLd} />
      <VendaleLanding />
    </>
  );
}
