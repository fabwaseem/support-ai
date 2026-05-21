import Link from "next/link";
import type { Route } from "next";
import { ChevronRight, Loader2 } from "@/lib/icons";
import { cn } from "@/lib/utils";

export function WidgetStatusPill({ active }: { active: boolean }) {
  return (
    <span className="wks-status" data-active={active ? "true" : "false"}>
      <span className="wks-status-dot" aria-hidden />
      {active ? "Live" : "Paused"}
    </span>
  );
}

export function WidgetLoading() {
  return (
    <div className="wks-loading">
      <Loader2 size={28} className="wks-loading-spinner" />
    </div>
  );
}

export function WidgetEmpty({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="wks-empty">
      <div className="wks-empty-icon">{icon}</div>
      <h3 className="wks-empty-title">{title}</h3>
      <p className="wks-empty-desc">{description}</p>
      {action ? <div className="wks-empty-action">{action}</div> : null}
    </div>
  );
}

export function WidgetNavCard({
  href,
  icon,
  title,
  description,
  accent,
}: {
  href: Route;
  icon: React.ReactNode;
  title: string;
  description: string;
  accent?: string;
}) {
  return (
    <Link href={href} className="wks-nav-card">
      <span
        className="wks-nav-card-icon"
        style={accent ? { background: `${accent}18`, color: accent } : undefined}
      >
        {icon}
      </span>
      <span className="wks-nav-card-body">
        <span className="wks-nav-card-title">{title}</span>
        <span className="wks-nav-card-desc">{description}</span>
      </span>
      <ChevronRight size={18} className="wks-nav-card-chevron" />
    </Link>
  );
}

export function WidgetSection({
  title,
  description,
  children,
  className,
  flush,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section
      className={cn("wks-section dash-panel", flush && "wks-section--flush", className)}
    >
      <header className="wks-section-head">
        <h2 className="wks-section-title">{title}</h2>
        {description ? (
          <p className="wks-section-desc">{description}</p>
        ) : null}
      </header>
      <div className="wks-section-body">{children}</div>
    </section>
  );
}

export function WidgetKvGrid({ children }: { children: React.ReactNode }) {
  return <dl className="wks-kv-grid">{children}</dl>;
}

export function WidgetKv({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={cn("wks-kv", wide && "wks-kv--wide")}>
      <dt className="wks-kv-label">{label}</dt>
      <dd className="wks-kv-value">{children}</dd>
    </div>
  );
}

export function WidgetStepList({
  steps,
}: {
  steps: {
    id: string;
    title: string;
    description: string;
    href: Route;
    done?: boolean;
  }[];
}) {
  return (
    <ol className="wks-steps">
      {steps.map((step, index) => (
        <li key={step.id} className="wks-step" data-done={step.done ? "true" : "false"}>
          <span className="wks-step-num">{step.done ? "✓" : index + 1}</span>
          <div className="wks-step-body">
            <Link href={step.href} className="wks-step-title">
              {step.title}
            </Link>
            <p className="wks-step-desc">{step.description}</p>
          </div>
          <ChevronRight size={16} className="wks-step-chevron" />
        </li>
      ))}
    </ol>
  );
}
