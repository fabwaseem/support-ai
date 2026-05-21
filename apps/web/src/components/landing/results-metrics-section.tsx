"use client";

import { FadeIn } from "@/components/landing/fade-in";

const stats = [
  { n: "Sell + support", l: "One widget for pre- and post-purchase" },
  { n: "RAG built-in", l: "Catalog, policies, and FAQs indexed" },
  { n: "GPT-4o", l: "Persuasive, accurate replies" },
  { n: "Full transcripts", l: "Learn what buyers actually ask" },
];

export function ResultsMetricsSection() {
  return (
    <section
      aria-label="What you get with Vendale"
      className="landing-section-light border-y border-neutral-200 bg-white px-4 py-14 sm:px-6 sm:py-16"
      data-landing-theme="light"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((s, i) => (
            <FadeIn key={s.l} delay={i * 0.06}>
              <div className="text-center md:text-left">
                <div className="mb-1 text-center font-extrabold text-neutral-900 md:text-left md:text-lg">
                  {s.n}
                </div>
                <div className="text-sm text-neutral-500">{s.l}</div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
