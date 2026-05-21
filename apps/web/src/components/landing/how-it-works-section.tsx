import { FadeIn } from "@/components/landing/fade-in";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const flow = [
  {
    title: "Create your widget",
    body: "Brand colors, welcome message, sales tone, and allowed domains. Tell Vendale how to sell and how to support.",
    tag: "Configure",
  },
  {
    title: "Add knowledge & files",
    body: "Product sheets, policies, and FAQs become searchable context—so answers cite what you actually offer.",
    tag: "Knowledge",
  },
  {
    title: "Embed on your store",
    body: "One script tag for Shopify, WordPress, custom React, or any HTML site. Live in minutes.",
    tag: "Install",
  },
  {
    title: "Shoppers get answers",
    body: "RAG-powered replies handle sizing, shipping, and objections while nudging toward checkout when it fits.",
    tag: "Convert",
  },
  {
    title: "Optimize from transcripts",
    body: "See every chat in the dashboard—spot missed sales cues, update docs, and refine prompts weekly.",
    tag: "Grow",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-linear-to-b from-landing-hero via-primary/25 to-landing-hero-end px-4 py-20 sm:px-6 sm:py-28"
    >
      <div
        className="hero-grid pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-24 -left-24 size-[min(100vw,28rem)] rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 -bottom-20 size-[min(90vw,22rem)] rounded-full bg-violet-400/10 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <FadeIn>
          <div className="mb-10 flex flex-col items-center text-center sm:mb-14">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5">
              <span
                className="bg-primary size-1.5 shrink-0 rounded-full shadow-[0_0_10px_color-mix(in_oklch,var(--primary)_45%,transparent)]"
                aria-hidden
              />
              <span className="text-primary text-xs font-bold tracking-[0.18em] uppercase">
                How it works
              </span>
            </div>
            <h2 className="mb-4 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
              {BRAND.taglineLines[0]}{" "}
              <span className="text-primary">{BRAND.taglineLines[1]}</span>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-white/55 sm:text-lg">
              Five steps from sign-up to a live widget—no SDK, no heavy
              integration. Your catalog and policies stay in control.
            </p>
          </div>
        </FadeIn>

        <div className="relative mx-auto max-w-2xl md:hidden">
          <div
            className="pointer-events-none absolute top-3 bottom-3 left-[22px] z-0 w-px -translate-x-1/2 bg-linear-to-b from-primary/35 via-primary/55 to-white/15"
            aria-hidden
          />
          <ol
            className="relative z-10 flex flex-col gap-12 sm:gap-14"
            aria-label={`How ${BRAND.name} works`}
          >
            {flow.map((step, i) => (
              <FadeIn key={step.title} delay={i * 0.06} y={20}>
                <li className="flex gap-4 sm:gap-5">
                  <div className="flex w-11 shrink-0 justify-center pt-1">
                    <div
                      className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-primary/90 bg-landing-hero text-xs font-extrabold text-primary shadow-[0_0_20px_color-mix(in_oklch,var(--primary)_25%,transparent)]"
                      aria-hidden
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>
                  <StepCard step={step} className="min-w-0 flex-1" />
                </li>
              </FadeIn>
            ))}
          </ol>
        </div>

        <div className="relative mx-auto hidden max-w-5xl md:block">
          <div
            className="pointer-events-none absolute top-10 bottom-10 left-1/2 z-0 w-px -translate-x-1/2 bg-linear-to-b from-white/12 via-primary/50 to-white/12"
            aria-hidden
          />
          <ol
            className="relative z-10 flex flex-col gap-10 lg:gap-12"
            aria-label={`How ${BRAND.name} works`}
          >
            {flow.map((step, i) => (
              <FadeIn key={step.title} delay={i * 0.08} y={28}>
                <li className="grid min-h-0 grid-cols-[1fr_5rem_1fr] items-center gap-0">
                  <div
                    className={cn(
                      "flex py-4 pr-6 lg:py-6",
                      isEven(i) ? "justify-end" : "justify-start",
                    )}
                  >
                    {isEven(i) ? (
                      <StepCard step={step} className="max-w-md" />
                    ) : (
                      <div className="max-w-md" aria-hidden />
                    )}
                  </div>

                  <div className="flex justify-center py-4 lg:py-6">
                    <div
                      className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-landing-hero text-sm font-extrabold text-primary shadow-[0_0_24px_color-mix(in_oklch,var(--primary)_30%,transparent)]"
                      aria-hidden
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>

                  <div
                    className={cn(
                      "flex py-4 pl-6 lg:py-6",
                      isEven(i) ? "justify-start" : "justify-end",
                    )}
                  >
                    {!isEven(i) ? (
                      <StepCard step={step} className="max-w-md" />
                    ) : (
                      <div className="max-w-md" aria-hidden />
                    )}
                  </div>
                </li>
              </FadeIn>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function isEven(i: number) {
  return i % 2 === 0;
}

function StepCard({
  step,
  className,
}: {
  step: (typeof flow)[number];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/10 bg-white/4 p-5 backdrop-blur-md transition-transform duration-300 ease-out sm:p-6",
        "hover:-translate-y-1 hover:border-white/15 hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)]",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl bg-linear-to-br from-primary/15 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-8 -right-8 size-32 rounded-full bg-primary/10 blur-2xl"
        aria-hidden
      />

      <div className="relative">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-primary/90 text-[10px] font-bold tracking-[0.2em] uppercase sm:text-xs">
            {step.tag}
          </span>
          <div
            className="h-px w-6 max-w-full bg-linear-to-r from-primary/80 to-transparent sm:w-8"
            aria-hidden
          />
        </div>
        <h3 className="mb-2 text-lg font-bold tracking-tight text-white sm:text-xl">
          {step.title}
        </h3>
        <p className="text-sm leading-relaxed text-white/55 sm:text-base">
          {step.body}
        </p>
      </div>
    </div>
  );
}
