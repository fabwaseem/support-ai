"use client";

import Link from "next/link";

import { FadeIn } from "@/components/landing/fade-in";
import { BRAND } from "@/lib/brand";

export function FinalCTASection() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28"
      style={{
        background:
          "linear-gradient(180deg, var(--landing-hero) 0%, var(--landing-hero-end) 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, color-mix(in oklch, var(--primary) 12%, transparent) 0%, transparent 70%)",
        }}
        aria-hidden
      />
      <div
        className="hero-grid pointer-events-none absolute inset-0 opacity-50"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <FadeIn>
          <span className="border-primary/20 bg-primary/10 text-primary mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold">
            <svg
              className="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Free during beta — no credit card
          </span>
          <h2 className="mb-5 text-4xl leading-tight font-black text-white sm:text-5xl md:text-6xl">
            {BRAND.taglineLines[0]}{" "}
            <span className="text-primary">{BRAND.taglineLines[1]}</span>
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-lg text-white/55">
            Launch {BRAND.name} on your site—grounded AI for product questions,
            checkout confidence, and support that never sleeps.
          </p>
          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className="shadow-primary-glow bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center justify-center rounded-full px-10 py-4 text-base font-bold transition-transform hover:scale-[1.02]"
            >
              Start free
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-10 py-4 text-base font-semibold text-white hover:bg-white/10"
            >
              Talk to us
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
            <span className="flex items-center gap-1.5">
              <ShieldCheckIcon />
              Origin allowlisting
            </span>
            <span className="flex items-center gap-1.5">
              <LockIcon />
              HTTPS everywhere
            </span>
            <span className="flex items-center gap-1.5">
              <ChartIcon />
              Full chat transcripts
            </span>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function ShieldCheckIcon() {
  return (
    <svg
      className="text-primary size-4"
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      className="text-primary size-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      className="text-primary size-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}
