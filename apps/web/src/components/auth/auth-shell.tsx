import Link from "next/link";
import { ArrowLeft, Bot, Sparkles, Zap } from "lucide-react";

import { BRAND } from "@/lib/brand";

const highlights = [
  {
    icon: Zap,
    title: "Live in minutes",
    body: "Paste one script tag and your AI chat is on your store.",
  },
  {
    icon: Sparkles,
    title: "Grounded answers",
    body: "Catalog, policies, and FAQs power every reply.",
  },
] as const;

function LogoMark({
  className,
  glow = false,
}: {
  className?: string;
  glow?: boolean;
}) {
  return (
    <div
      className={`bg-primary flex size-11 items-center justify-center rounded-2xl ${glow ? "shadow-primary-glow" : "shadow-lg shadow-primary/25"} ${className ?? ""}`}
    >
      <Bot className="text-primary-foreground size-6" strokeWidth={2} />
    </div>
  );
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-landing-hero lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_55%,color-mix(in_oklch,var(--primary)_20%,transparent),transparent_70%)]"
          aria-hidden
        />

        <div className="relative flex flex-col gap-10">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/75 backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden />
            Back to home
          </Link>

          <div className="space-y-8">
            <Link href="/" className="inline-flex items-center gap-3">
              <LogoMark glow />
              <span className="text-2xl font-extrabold tracking-tight text-white">
                {BRAND.name}
              </span>
            </Link>

            <div>
              <h2 className="mb-3 max-w-md text-3xl font-extrabold tracking-tight text-white xl:text-4xl">
                {BRAND.taglineLines[0]}
                <span className="text-primary block">{BRAND.taglineLines[1]}</span>
              </h2>
              <p className="max-w-sm text-base leading-relaxed text-white/50">
                {BRAND.shortDescription}
              </p>
            </div>
          </div>
        </div>

        <ul className="relative space-y-5">
          {highlights.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                <Icon className="text-primary size-5" aria-hidden />
              </div>
              <div>
                <p className="font-semibold text-white">{title}</p>
                <p className="text-sm text-white/45">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-muted/20 flex min-h-screen flex-col">
        <header className="flex items-center justify-between p-4 sm:px-8 sm:pt-6 lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="size-10 rounded-xl" />
            <span className="text-lg font-bold tracking-tight">{BRAND.name}</span>
          </Link>
          <Link
            href="/"
            className="text-muted-foreground inline-flex items-center gap-1.5 rounded-full border border-border/80 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Home
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <p className="text-muted-foreground px-4 pb-6 text-center text-xs sm:pb-8">
          © {new Date().getFullYear()} {BRAND.name}
        </p>
      </div>
    </div>
  );
}
