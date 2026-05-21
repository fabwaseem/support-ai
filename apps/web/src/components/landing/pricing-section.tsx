"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Gem, Rocket, Zap } from "lucide-react";

import { FadeIn } from "@/components/landing/fade-in";
import { cn } from "@/lib/utils";

const PRO_CARD_BG = "var(--landing-card-dark)";
const CHECK_ON = "var(--success)";

type Billing = "monthly" | "yearly";

const prices: Record<Billing, [string, string, string]> = {
  monthly: ["$0", "$49", "$149"],
  yearly: ["$0", "$39", "$119"],
};

type Plan = {
  name: string;
  audience: string;
  audienceStyle: "primary" | "accent";
  desc: string;
  icon: typeof Zap;
  highlight?: boolean;
  features: { text: string; on: boolean }[];
};

const plans: Plan[] = [
  {
    name: "Beta",
    audience: "Early adopters",
    audienceStyle: "primary",
    desc: "Free while we refine Vendale. Unlimited widgets, 500 AI messages per month, and full knowledge base for sales and support.",
    icon: Zap,
    features: [
      { text: "Embeddable chat widget", on: true },
      { text: "Knowledge base + RAG", on: true },
      { text: "GPT-4o & GPT-4o mini", on: true },
      { text: "Conversation history", on: true },
      { text: "File attachments in chat", on: true },
      { text: "Priority support & SLA", on: false },
    ],
  },
  {
    name: "Growth",
    audience: "Growing teams",
    audienceStyle: "accent",
    desc: "For teams with real traffic—higher message limits, multiple companies, and email support when you need a human.",
    icon: Rocket,
    highlight: true,
    features: [
      { text: "Everything in Beta", on: true },
      { text: "5,000 messages / month", on: true },
      { text: "Unlimited knowledge documents", on: true },
      { text: "Origin allowlisting", on: true },
      { text: "Export conversations", on: true },
      { text: "Custom model limits", on: true },
    ],
  },
  {
    name: "Scale",
    audience: "High volume",
    audienceStyle: "primary",
    desc: "For agencies and larger sites that need higher quotas, dedicated onboarding, and procurement-friendly terms.",
    icon: Gem,
    features: [
      { text: "Everything in Growth", on: true },
      { text: "20,000+ messages / month", on: true },
      { text: "Multiple team seats", on: true },
      { text: "Usage reporting", on: true },
      { text: "Dedicated success contact", on: true },
      { text: "Custom contracts", on: true },
    ],
  },
];

function FeatureRow({
  on,
  variant,
  children,
}: {
  on: boolean;
  variant: "light" | "dark";
  children: ReactNode;
}) {
  const isLight = variant === "light";
  return (
    <li
      className={cn(
        "flex items-start gap-3 text-sm leading-snug",
        isLight
          ? on
            ? "text-neutral-800"
            : "text-neutral-400"
          : on
            ? "text-white/95"
            : "text-white/45",
      )}
    >
      {on ? (
        <span
          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: CHECK_ON }}
          aria-hidden
        >
          <svg
            className="size-2.5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3.5}
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      ) : (
        <span
          className={cn(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
            isLight ? "bg-neutral-200/80" : "bg-white/15",
          )}
          aria-hidden
        >
          <svg
            className={cn(
              "size-2.5",
              isLight ? "text-neutral-400" : "text-white/50",
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </span>
      )}
      {children}
    </li>
  );
}

export function PricingSection() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const tierPrices = prices[billing];

  return (
    <section
      id="pricing"
      className="landing-section-light bg-landing-muted px-4 py-20 sm:px-6 sm:py-28"
      data-landing-theme="light"
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="mb-3 text-center text-3xl font-extrabold text-neutral-900 sm:text-4xl">
            Pricing that scales with your store
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-[15px] text-neutral-500 sm:mb-12 sm:text-base">
            Start free during beta. Upgrade as traffic and conversation volume
            grow—no setup fees, cancel anytime.
          </p>

          <div className="mb-12 flex justify-center sm:mb-14">
            <div className="inline-flex items-center gap-0 rounded-full border border-neutral-200/90 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={cn(
                  "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors sm:px-7",
                  billing === "monthly"
                    ? "bg-landing-card-dark text-white"
                    : "text-neutral-900",
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={cn(
                  "flex items-center gap-2 rounded-full py-2.5 pr-2 pl-5 text-sm font-semibold transition-colors sm:pl-7",
                  billing === "yearly"
                    ? "bg-landing-card-dark text-white"
                    : "text-neutral-900",
                )}
              >
                Yearly
                <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide">
                  20% OFF
                </span>
              </button>
            </div>
          </div>
        </FadeIn>

        <div className="grid gap-6 md:grid-cols-3 md:items-stretch">
          {plans.map((plan, i) => {
            const price = tierPrices[i];
            const variant = plan.highlight ? "dark" : "light";
            const Icon = plan.icon;

            return (
              <FadeIn key={plan.name} delay={i * 0.06}>
                <div
                  className={cn(
                    "flex h-full flex-col rounded-2xl border p-8 shadow-sm transition-shadow duration-300",
                    plan.highlight
                      ? "border-transparent text-white shadow-md"
                      : "border-neutral-200/90 bg-white shadow-[0_2px_24px_rgba(15,23,42,0.06)]",
                  )}
                  style={
                    plan.highlight
                      ? { backgroundColor: PRO_CARD_BG }
                      : undefined
                  }
                >
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div
                      className={cn(
                        "flex size-11 items-center justify-center rounded-xl",
                        plan.highlight ? "bg-white/10" : "bg-neutral-100",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-6",
                          plan.highlight ? "text-white" : "text-neutral-900",
                        )}
                        strokeWidth={1.75}
                        aria-hidden
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold sm:text-2xl">{price}</p>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          plan.highlight ? "text-white/70" : "text-neutral-500",
                        )}
                      >
                        / month
                      </p>
                    </div>
                  </div>

                  <h3
                    className={cn(
                      "text-lg font-bold",
                      plan.highlight ? "text-white" : "text-neutral-900",
                    )}
                  >
                    {plan.name}
                  </h3>
                  <span
                    className={cn(
                      "mt-2 inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold",
                      plan.audienceStyle === "accent"
                        ? "bg-primary text-primary-foreground"
                        : "bg-landing-card-dark text-white",
                    )}
                  >
                    {plan.audience}
                  </span>

                  <p
                    className={cn(
                      "mt-4 mb-8 text-sm leading-relaxed",
                      plan.highlight ? "text-white/75" : "text-neutral-500",
                    )}
                  >
                    {plan.desc}
                  </p>

                  <Link
                    href="/signup"
                    className={cn(
                      "mb-8 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition-colors",
                      plan.highlight
                        ? "bg-white text-landing-card-dark hover:bg-neutral-100"
                        : "bg-neutral-100 text-neutral-900 hover:bg-neutral-200/90",
                    )}
                  >
                    {plan.name === "Beta" ? "Start free" : "Get started"}
                    <span aria-hidden>→</span>
                  </Link>

                  <p
                    className={cn(
                      "mb-4 text-sm font-bold",
                      plan.highlight ? "text-white" : "text-neutral-900",
                    )}
                  >
                    Included in this plan
                  </p>
                  <ul className="flex flex-col gap-3">
                    {plan.features.map((f) => (
                      <FeatureRow key={f.text} on={f.on} variant={variant}>
                        {f.text}
                      </FeatureRow>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            );
          })}
        </div>

        {billing === "yearly" && (
          <p className="mt-8 text-center text-xs text-neutral-500">
            Prices shown are per month, billed annually.
          </p>
        )}
      </div>
    </section>
  );
}
