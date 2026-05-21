"use client";

import { Building2, Headphones, ShoppingBag, Users } from "lucide-react";

import { FadeIn } from "@/components/landing/fade-in";
import { BRAND } from "@/lib/brand";

const cases = [
  {
    title: "DTC brands",
    body: "Answer product, sizing, and shipping questions on the product page—while suggesting bundles and promos that match your playbook.",
    icon: ShoppingBag,
  },
  {
    title: "Online marketplaces",
    body: "Give every seller a consistent AI layer for pre-sale questions and post-purchase support without scaling headcount linearly.",
    icon: Users,
  },
  {
    title: "Agencies",
    body: "Deploy a Vendale widget per client storefront. One login, separate knowledge bases, and brand-specific prompts.",
    icon: Building2,
  },
  {
    title: "Support & CX teams",
    body: "Deflect repetitive tickets, keep transcripts for QA, and escalate edge cases when shoppers need a human.",
    icon: Headphones,
  },
];

export function UseCasesSection() {
  return (
    <section
      className="landing-section-light bg-white px-4 py-20 sm:px-6 sm:py-28"
      data-landing-theme="light"
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <p className="text-primary mb-3 text-center text-sm font-semibold tracking-[0.2em] uppercase">
            Who uses {BRAND.name}
          </p>
          <h2 className="mx-auto mb-12 max-w-2xl text-center text-3xl font-extrabold text-neutral-900 sm:text-4xl md:text-5xl">
            Built for brands that{" "}
            <span className="text-primary">sell and support online</span>
          </h2>
        </FadeIn>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cases.map(({ title, body, icon: Icon }, i) => (
            <FadeIn key={title} delay={i * 0.07}>
              <div className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-landing-surface/50 p-6 transition-shadow hover:shadow-md">
                <Icon
                  className="text-primary mb-4 size-10"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <h3 className="mb-2 text-lg font-bold text-neutral-900">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-neutral-600">
                  {body}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
