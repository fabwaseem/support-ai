import type { Metadata } from "next";

import { BRAND } from "@/lib/brand";
import { env } from "@/lib/env";

const siteUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

export const defaultKeywords = [
  "Vendale",
  "AI chat widget",
  "ecommerce support",
  "sales chatbot",
  "customer support automation",
  "knowledge base RAG",
  "GPT-4o chat",
  "website chat widget",
  "embeddable AI assistant",
  "Shopify support chat",
  "live chat AI",
  "deflect support tickets",
] as const;

const defaultOgImages = [
  {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${BRAND.name} — ${BRAND.tagline}`,
  },
];

export function siteMetadata(overrides?: Metadata): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${BRAND.name} — ${BRAND.tagline}`,
      template: `%s · ${BRAND.name}`,
    },
    description: BRAND.description,
    keywords: [...defaultKeywords],
    authors: [{ name: BRAND.name, url: BRAND.url }],
    creator: BRAND.name,
    publisher: BRAND.name,
    applicationName: BRAND.name,
    category: "technology",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    referrer: "origin-when-cross-origin",
    alternates: {
      canonical: "/",
      languages: { "en-US": "/" },
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      locale: "en_US",
      url: siteUrl,
      siteName: BRAND.name,
      title: `${BRAND.name} — ${BRAND.tagline}`,
      description: BRAND.description,
      images: defaultOgImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${BRAND.name} — ${BRAND.tagline}`,
      description: BRAND.shortDescription,
      creator: BRAND.twitter,
      images: ["/opengraph-image"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    other: {
      "apple-mobile-web-app-title": BRAND.name,
    },
    ...overrides,
  };
}

export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const fullTitle = `${title} · ${BRAND.name}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: BRAND.name,
      type: "website",
      locale: "en_US",
      images: defaultOgImages,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function faqPageJsonLd(
  items: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: BRAND.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: BRAND.description,
    url: siteUrl,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free beta tier available",
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND.name,
    url: siteUrl,
    description: BRAND.description,
    email: BRAND.email,
  };
}

export { siteUrl };
