import Link from "next/link";
import type { Route } from "next";
import { ChevronRight, Loader2 } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Widget } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function WidgetStatusPill({ active }: { active: boolean }) {
  return (
    <Badge
      variant={active ? "default" : "secondary"}
      className={cn(
        "gap-1.5 font-medium",
        active &&
          "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-muted-foreground/50",
        )}
        aria-hidden
      />
      {active ? "Live" : "Paused"}
    </Badge>
  );
}

export function WidgetLoading() {
  return (
    <div className="flex min-h-[240px] items-center justify-center">
      <Loader2 className="text-muted-foreground size-7 animate-spin" />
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
    <Card className="border-dashed py-12">
      <CardContent className="flex flex-col items-center px-6 text-center">
        <div className="bg-muted text-muted-foreground mb-4 flex size-14 items-center justify-center rounded-2xl">
          {icon}
        </div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-muted-foreground mt-2 max-w-md text-sm">{description}</p>
        {action ? <div className="mt-6">{action}</div> : null}
      </CardContent>
    </Card>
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
    <Button
      variant="outline"
      nativeButton={false}
      render={
        <Link
          href={href}
          className="group h-auto w-full justify-between gap-3 px-4 py-3 text-left"
        />
      }
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-lg"
          style={
            accent
              ? { background: `${accent}18`, color: accent }
              : undefined
          }
        >
          {icon}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium">{title}</span>
          <span className="text-muted-foreground block truncate text-xs">
            {description}
          </span>
        </span>
      </span>
      <ChevronRight className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Button>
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
    <Card className={cn(flush && "gap-0 py-0", className)}>
      <CardHeader className={cn(flush && "border-b pb-4")}>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className={cn(flush && "px-0 pb-0")}>{children}</CardContent>
    </Card>
  );
}

export function WidgetKvGrid({ children }: { children: React.ReactNode }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>
  );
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
    <div className={cn("space-y-1", wide && "sm:col-span-2 lg:col-span-3")}>
      <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {label}
      </dt>
      <dd className="text-sm break-all">{children}</dd>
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
    <ol className="divide-y">
      {steps.map((step, index) => (
        <li key={step.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
              step.done
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : "bg-muted text-muted-foreground",
            )}
          >
            {step.done ? "✓" : index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <Link
              href={step.href}
              className="hover:text-primary font-medium transition-colors"
            >
              {step.title}
            </Link>
            <p className="text-muted-foreground mt-1 text-sm">{step.description}</p>
          </div>
          <ChevronRight className="text-muted-foreground mt-0.5 size-4 shrink-0" />
        </li>
      ))}
    </ol>
  );
}

export function WidgetSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("w-full rounded-xl", className)} />;
}

const WIDGET_QUICK_ACTIONS = [
  { suffix: "/analytics", label: "Analytics" },
  { suffix: "/customize", label: "Style" },
  { suffix: "/install", label: "Install" },
] as const;

export function WidgetCard({
  widget,
  icons,
}: {
  widget: Widget;
  icons: {
    analytics: React.ReactNode;
    style: React.ReactNode;
    install: React.ReactNode;
  };
}) {
  const overviewHref = `/dashboard/widgets/${widget.id}` as Route;
  const actionIcons = [icons.analytics, icons.style, icons.install];

  return (
    <Card className="group relative gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-80"
        style={{ background: widget.brandColor }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-8 -right-8 size-24 rounded-full opacity-[0.07] blur-2xl transition-opacity group-hover:opacity-[0.12]"
        style={{ background: widget.brandColor }}
        aria-hidden
      />

      <Link
        href={overviewHref}
        className="block px-5 pt-5 pb-4 transition-colors hover:bg-muted/20"
      >
        <div className="flex items-start gap-3.5">
          <span
            className="ring-border/60 flex size-11 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1"
            style={{ background: widget.brandColor }}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="truncate text-base leading-snug">
                {widget.name}
              </CardTitle>
              <WidgetStatusPill active={widget.isActive} />
            </div>
            <CardDescription className="mt-1.5 line-clamp-1 text-xs">
              {widget.model}
            </CardDescription>
            <p className="text-muted-foreground/70 mt-1 truncate font-mono text-[11px]">
              {widget.publicKey}
            </p>
          </div>
        </div>
      </Link>

      <div className="border-t px-3 py-2.5">
        <div className="grid grid-cols-3 gap-1">
          {WIDGET_QUICK_ACTIONS.map(({ suffix, label }, index) => (
            <Link
              key={suffix}
              href={`/dashboard/widgets/${widget.id}${suffix}` as Route}
              className="text-muted-foreground hover:text-foreground hover:bg-muted/60 flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-medium transition-colors"
            >
              <span className="text-foreground/80 [&>svg]:size-4">
                {actionIcons[index]}
              </span>
              {label}
            </Link>
          ))}
        </div>
      </div>
    </Card>
  );
}
