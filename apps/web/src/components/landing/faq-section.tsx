"use client";

import Link from "next/link";

import { FadeIn } from "@/components/landing/fade-in";
import { BRAND } from "@/lib/brand";
import { type FaqItem, faqLeft, faqRight } from "@/lib/faq-content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

function FaqColumn({
  items,
  className,
}: {
  items: FaqItem[];
  className?: string;
}) {
  return (
    <Accordion
      defaultValue={[]}
      className={cn("flex w-full flex-col gap-3", className)}
    >
      {items.map((item, i) => (
        <AccordionItem
          key={item.q}
          value={`faq-${i}-${item.q.slice(0, 8)}`}
          className="rounded-2xl border border-neutral-200/90! border-b-0! bg-white px-0 shadow-sm"
        >
          <AccordionTrigger className="px-5 py-4 text-left text-sm font-semibold text-neutral-900 hover:no-underline">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-4 text-sm leading-relaxed text-neutral-600">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FAQSection() {
  return (
    <section
      id="faq"
      className="landing-section-light bg-landing-muted px-4 py-20 sm:px-6 sm:py-28"
      data-landing-theme="light"
    >
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <h2 className="mb-3 text-center text-3xl font-extrabold text-neutral-900 sm:text-4xl md:text-5xl">
            Frequently asked questions
          </h2>
          <p className="mx-auto mb-12 max-w-xl text-center text-neutral-600">
            Sales, support, embedding, and billing—answered before you create an
            account.
          </p>
        </FadeIn>

        <div className="mb-12 grid gap-6 md:grid-cols-2 md:gap-8">
          <FaqColumn items={faqLeft} />
          <FaqColumn items={faqRight} />
        </div>

        <FadeIn>
          <div className="bg-primary flex flex-col items-stretch justify-between gap-6 rounded-3xl px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
            <div>
              <h3 className="mb-2 text-xl font-bold text-white sm:text-2xl">
                Still deciding?
              </h3>
              <p className="max-w-md text-sm text-white/75">
                Questions about security, procurement, or a live walkthrough—
                {BRAND.name} helps teams evaluating AI for commerce.
              </p>
            </div>
            <Link
              href="/contact"
              className="text-primary inline-flex shrink-0 items-center justify-center rounded-full bg-white px-8 py-3 text-sm font-bold transition-colors hover:bg-neutral-100"
            >
              Contact us
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
