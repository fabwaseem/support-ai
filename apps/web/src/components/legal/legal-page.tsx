import Link from "next/link";
import type { Route } from "next";

import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function LegalPageShell({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-28 pb-20 sm:px-6 lg:px-8 lg:pt-32",
        className,
      )}
    >
      <header className="mb-10 border-b border-neutral-200/80 pb-10 sm:mb-12 sm:pb-12">
        <Link
          href="/"
          className="text-primary mb-4 inline-block text-xs font-bold tracking-[0.2em] uppercase hover:underline"
        >
          {BRAND.name}
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
            {description}
          </p>
        ) : null}
      </header>
      <div className="space-y-10 text-neutral-700 sm:space-y-12">{children}</div>
    </article>
  );
}

export function LegalSection({
  title,
  children,
  id,
}: {
  title: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-32">
      <h2 className="mb-4 text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
        {title}
      </h2>
      <div className="space-y-4 text-base leading-relaxed">{children}</div>
    </section>
  );
}

export function LegalCard({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-sm sm:p-8",
        className,
      )}
    >
      {title ? (
        <h3 className="mb-3 text-lg font-bold text-neutral-900">{title}</h3>
      ) : null}
      <div className="space-y-3 text-base leading-relaxed text-neutral-600">
        {children}
      </div>
    </div>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function LegalCta({
  href,
  label,
  variant = "primary",
}: {
  href: Route;
  label: string;
  variant?: "primary" | "outline";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-bold transition-colors sm:text-base",
        variant === "primary"
          ? "bg-primary text-primary-foreground shadow-primary-glow hover:bg-primary/90"
          : "border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50",
      )}
    >
      {label}
    </Link>
  );
}

export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="text-primary font-semibold hover:underline"
    >
      {children}
    </a>
  );
}
