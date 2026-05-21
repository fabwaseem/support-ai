"use client";

import { motion, useReducedMotion } from "motion/react";

import { FadeIn } from "@/components/landing/fade-in";
import { cn } from "@/lib/utils";

const SECTION_BG = "#f8f9fa";

type Testimonial = {
  quote: string;
  body: string;
  name: string;
  role: string;
};

const testimonials: Testimonial[] = [
  {
    quote: "Live in under an hour.",
    body: "We pasted Vendale on our Shopify theme and uploaded catalog PDFs. Same afternoon the bot was answering sizing and shipping without our team online.",
    name: "Alex R.",
    role: "Founder, DTC apparel",
  },
  {
    quote: "Sells while we sleep.",
    body: "Pre-purchase questions used to stall checkout. Now the widget nudges buyers with real product specs and honest policy answers from our knowledge base.",
    name: "Priya M.",
    role: "Head of ecommerce",
  },
  {
    quote: "One dashboard, many stores.",
    body: "Our agency runs Vendale for twelve client brands—each with its own KB, colors, and allowed domains. Faster than bespoke bots per merchant.",
    name: "Chris V.",
    role: "Director, digital agency",
  },
  {
    quote: "Transcripts drive merchandising.",
    body: "We read what shoppers actually ask and update offers weekly. Conversion lifted once we indexed warranty and bundle docs.",
    name: "Jordan K.",
    role: "Growth lead",
  },
  {
    quote: "Developers love the install.",
    body: "One script tag and origin allowlisting—no iframe circus. Staging and prod widgets stay separate with different keys.",
    name: "Sam T.",
    role: "Staff engineer",
  },
  {
    quote: "File uploads just work.",
    body: "Customers attach order screenshots and invoices. Vendale reads them and still pulls catalog context when it needs policy detail.",
    name: "Elena D.",
    role: "CX lead",
  },
  {
    quote: "Tone stays on-brand.",
    body: "System prompt plus business context means the bot sounds like our store—not a generic assistant. We tune temperature per widget.",
    name: "Marcus L.",
    role: "Brand lead, marketplace",
  },
  {
    quote: "Beta pricing is fair.",
    body: "We started free, hit message limits predictably, and upgraded when holiday traffic spiked. No surprise overages yet.",
    name: "Nina O.",
    role: "Ops manager",
  },
  {
    quote: "Handoff when it matters.",
    body: "When someone asks for a human, the bot says so clearly instead of guessing. Our team picks up with full chat history in the dashboard.",
    name: "Devon W.",
    role: "Support manager",
  },
];

const createColumns = (items: Testimonial[]) => {
  const columns: Testimonial[][] = [];
  for (let i = 0; i < items.length; i += 3) {
    columns.push(items.slice(i, i + 3));
  }
  return columns;
};

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <article
      className={cn(
        "w-full shrink-0 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-sm",
        "transition-shadow duration-300 hover:shadow-md",
      )}
    >
      <span
        className="text-primary/30 pointer-events-none mb-2 block text-4xl leading-none font-serif select-none"
        aria-hidden
      >
        &ldquo;
      </span>
      <p className="mb-2 text-[15px] font-bold text-neutral-900">{t.quote}</p>
      <p className="mb-5 text-sm leading-relaxed text-neutral-500">{t.body}</p>
      <div className="flex items-center gap-3">
        <div
          className="from-primary to-violet-700 size-10 shrink-0 rounded-full bg-linear-to-br"
          aria-hidden
        />
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-neutral-900">
            {t.name}
          </div>
          <div className="truncate text-xs text-neutral-500">{t.role}</div>
        </div>
      </div>
    </article>
  );
}

function VerticalMarqueeColumn({
  items,
  durationSec,
  reverse,
}: {
  items: Testimonial[];
  durationSec: number;
  reverse?: boolean;
}) {
  const reduce = useReducedMotion();
  const loop = [...items, ...items];

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        reduce ? "h-auto" : "h-[min(42rem,70vh)]",
      )}
      style={
        reduce
          ? undefined
          : {
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
            }
      }
    >
      <motion.div
        className="flex flex-col gap-4"
        initial={reduce ? false : reverse ? { y: "-50%" } : { y: "0%" }}
        animate={
          reduce
            ? undefined
            : reverse
              ? { y: ["-50%", "0%"] }
              : { y: ["0%", "-50%"] }
        }
        transition={
          reduce
            ? undefined
            : {
                duration: durationSec,
                ease: "linear",
                repeat: Infinity,
                repeatType: "loop",
              }
        }
      >
        {(reduce ? items : loop).map((t, i) => (
          <TestimonialCard key={`${t.name}-${i}`} t={t} />
        ))}
      </motion.div>
    </div>
  );
}

export function TestimonialsSection() {
  const columns = createColumns(testimonials);

  return (
    <section
      className="landing-section-light px-4 py-20 sm:px-6 sm:py-28"
      data-landing-theme="light"
      style={{ backgroundColor: SECTION_BG }}
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="mb-3 text-center text-3xl font-extrabold text-neutral-900 sm:text-4xl">
            Teams growing revenue with Vendale
          </h2>
          <p className="mx-auto mb-12 max-w-xl text-center text-[15px] text-neutral-500 sm:text-base">
            Store owners, agencies, and CX leads use one embeddable widget to
            sell and support—from the same knowledge base.
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          <VerticalMarqueeColumn items={columns[0] ?? []} durationSec={38} />
          <VerticalMarqueeColumn
            items={columns[1] ?? []}
            durationSec={44}
            reverse
          />
          <VerticalMarqueeColumn items={columns[2] ?? []} durationSec={41} />
        </div>
      </div>
    </section>
  );
}
