"use client";

import { BookOpen, Code, Sparkles } from "lucide-react";

import { FadeIn } from "@/components/landing/fade-in";
import { BRAND } from "@/lib/brand";

const steps = [
  {
    step: "01",
    title: "Teach it your business",
    body: "Upload catalogs, shipping policies, FAQs, and sales playbooks. Vendale indexes everything so answers stay grounded in what you actually sell.",
    icon: BookOpen,
  },
  {
    step: "02",
    title: "Match your brand voice",
    body: "Set tone, offers, and guardrails in the system prompt. Guide shoppers toward purchase while support stays accurate and on-policy.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Embed in one line",
    body: "Paste a single script tag on your storefront or marketing site. Shoppers get instant sales and support without leaving the page.",
    icon: Code,
  },
];

export function SolutionSection() {
  return (
    <section
      id="features"
      className="landing-section-light bg-landing-surface px-4 py-20 sm:px-6 sm:py-28"
      data-landing-theme="light"
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <p className="text-primary mb-3 text-center text-sm font-semibold tracking-[0.2em] uppercase">
            What {BRAND.name} does
          </p>
          <h2 className="mx-auto mb-4 max-w-3xl text-center text-3xl font-extrabold text-neutral-900 sm:text-4xl md:text-5xl">
            One widget for{" "}
            <span className="text-primary">sales and support</span>
          </h2>
          <p className="mx-auto mb-14 max-w-2xl text-center text-base text-neutral-600">
            Convert curious visitors and resolve tickets from the same AI layer.
            Ground every reply in your products, policies, and brand—not
            generic chatbot filler.
          </p>
        </FadeIn>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map(({ step, title, body, icon: Icon }, i) => (
            <FadeIn key={step} delay={i * 0.1}>
              <div className="flex h-full flex-col rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
                <span className="bg-primary/15 text-primary mb-4 inline-flex size-10 items-center justify-center rounded-2xl text-sm font-bold">
                  {step}
                </span>
                <Icon
                  className="text-primary mb-3 size-8"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <h3 className="mb-2 text-xl font-bold text-neutral-900">
                  {title}
                </h3>
                <p className="flex-1 text-sm leading-relaxed text-neutral-600">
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
