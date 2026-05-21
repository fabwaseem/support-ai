import Link from "next/link";
import type { Route } from "next";
import { Bot } from "lucide-react";

import { BRAND } from "@/lib/brand";

const product = [
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "/login", label: "Log in" },
];

const company = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/signup", label: "Sign up" },
];

const legal = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

function LogoMark() {
  return (
    <div className="bg-primary flex size-8 items-center justify-center rounded-lg">
      <Bot className="text-primary-foreground size-4" strokeWidth={2} />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-landing-hero px-4 py-12 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div>
          <Link href="#home" className="mb-4 flex items-center gap-2.5">
            <LogoMark />
            <span className="text-base font-bold text-white">{BRAND.name}</span>
          </Link>
          <p className="max-w-xs text-sm text-white/45">
            {BRAND.tagline} {BRAND.shortDescription}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-wider text-white/40 uppercase">
              Product
            </p>
            <ul className="space-y-2 text-sm text-white/55">
              {product.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href as Route}
                    className="transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold tracking-wider text-white/40 uppercase">
              Company
            </p>
            <ul className="space-y-2 text-sm text-white/55">
              {company.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href as Route}
                    className="transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold tracking-wider text-white/40 uppercase">
              Legal
            </p>
            <ul className="space-y-2 text-sm text-white/55">
              {legal.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href as Route}
                    className="transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
        <p className="text-sm text-white/35">
          © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
