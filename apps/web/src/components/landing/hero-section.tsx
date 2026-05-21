"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { MarketingWidgetPreview } from "@/components/landing/widget-preview";
import ShaderBackground from "@/components/providers/shader-background";
import { BRAND } from "@/lib/brand";

export function HeroSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="home"
      className="relative min-h-screen overflow-hidden pt-28 pb-0 sm:pt-32"
    >
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden
      >
        <ShaderBackground className="absolute -top-[min(16vh,120px)] left-0 h-[calc(100%+min(20vh,160px))] w-full rotate-180" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 z-1 backdrop-blur-md supports-backdrop-filter:backdrop-blur-lg"
        aria-hidden
      />
      <div
        className="hero-grid pointer-events-none absolute inset-0 z-2 opacity-80"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 58% at 50% 36%, #fff 0%, #fff 32%, rgba(255,255,255,0.45) 52%, rgba(255,255,255,0) 74%)",
          maskImage:
            "radial-gradient(ellipse 72% 58% at 50% 36%, #fff 0%, #fff 32%, rgba(255,255,255,0.45) 52%, rgba(255,255,255,0) 74%)",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-[-80px] left-1/2 z-2 h-[400px] w-[min(600px,100%)] -translate-x-1/2 rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse, color-mix(in oklch, var(--primary) 18%, transparent) 0%, transparent 70%)",
        }}
        aria-hidden
      />

      <div className="relative z-10 px-4 pt-6 text-center sm:px-6 sm:pt-8">
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduce ? 0 : 0.65,
            delay: reduce ? 0 : 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mx-auto mb-5 max-w-4xl text-4xl leading-[1.12] font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
        >
          <span className="block text-white">{BRAND.taglineLines[0]}</span>
          <span className="text-primary block">{BRAND.taglineLines[1]}</span>
        </motion.h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.14 }}
          className="mx-auto mb-8 max-w-xl text-base text-white/55 sm:text-lg md:text-xl"
        >
          {BRAND.shortDescription}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.2 }}
          className="mb-14 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
        >
          <Link
            href="/signup"
            className="shadow-primary-glow bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center rounded-full px-8 py-3.5 text-base font-bold transition-transform hover:scale-[1.02] sm:w-auto"
          >
            Start free
          </Link>
          <Link
            href="#how-it-works"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/10 sm:w-auto"
          >
            See how it works
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduce ? 0 : 0.75,
          delay: reduce ? 0 : 0.28,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-10 mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-20"
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          <div
            className="relative rounded-4xl border border-white/20 p-3 shadow-[0_40px_100px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.06)_inset] sm:rounded-[36px] sm:p-3 md:rounded-[40px] md:p-5"
            style={{
              background:
                "linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.08) 100%)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 rounded-[24px] opacity-50 sm:rounded-[30px] md:rounded-[32px]"
              style={{
                background:
                  "radial-gradient(ellipse 80% 50% at 50% 0%, color-mix(in oklch, var(--primary) 12%, transparent) 0%, transparent 55%)",
              }}
              aria-hidden
            />
            <div className="relative overflow-hidden rounded-[20px] bg-black/20 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.45)] ring-1 ring-white/10 sm:rounded-[24px] sm:p-6 md:rounded-[28px]">
              <MarketingWidgetPreview />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
