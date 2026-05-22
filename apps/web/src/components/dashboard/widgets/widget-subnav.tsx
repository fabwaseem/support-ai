"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronLeft,
  Code,
  MessagesSquare,
  Palette,
  Sparkles,
} from "@/lib/icons";
import { cn } from "@/lib/utils";
import { WidgetStatusPill } from "./widget-ui";

const LINKS = [
  { suffix: "", label: "Overview", icon: Sparkles, exact: true },
  { suffix: "/analytics", label: "Analytics", icon: BarChart3 },
  { suffix: "/customize", label: "Customize", icon: Palette },
  { suffix: "/install", label: "Install", icon: Code },
  { suffix: "/conversations", label: "Conversations", icon: MessagesSquare },
] as const;

export function WidgetSubnav({
  widgetId,
  widgetName,
  brandColor,
  isActive,
}: {
  widgetId: string;
  widgetName: string;
  brandColor: string;
  isActive: boolean;
}) {
  const pathname = usePathname();
  const base = `/dashboard/widgets/${widgetId}`;

  return (
    <header className="border-b pb-4">
      <div className="mb-3 flex min-w-0 items-center gap-3">
        <Link
          href={"/dashboard/widgets" as Route}
          className="text-muted-foreground hover:text-foreground inline-flex shrink-0 items-center gap-0.5 text-xs font-medium transition-colors"
        >
          <ChevronLeft className="size-3.5" strokeWidth={2.5} />
          Widgets
        </Link>
        <span
          className="bg-border hidden h-4 w-px shrink-0 sm:block"
          aria-hidden
        />
        <span
          className="ring-border/60 size-8 shrink-0 rounded-lg ring-1"
          style={{ background: brandColor }}
          aria-hidden
        />
        <h1 className="min-w-0 truncate text-lg font-semibold tracking-tight">
          {widgetName}
        </h1>
        <WidgetStatusPill active={isActive} />
      </div>

      <nav
        className="mt-3 flex w-full gap-1 rounded-lg border p-1"
        aria-label="Widget sections"
      >
        {LINKS.map((link) => {
          const { suffix, label, icon: Icon } = link;
          const href = `${base}${suffix}` as Route;
          const active =
            "exact" in link && link.exact
              ? pathname === base
              : pathname.startsWith(href);

          return (
            <Link
              key={suffix}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-1 py-2 text-xs font-medium transition-colors sm:px-2 sm:text-sm",
                active
                  ? "text-white shadow-sm"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
              style={
                active ? { backgroundColor: brandColor } : undefined
              }
            >
              <Icon className="size-3.5 shrink-0 sm:size-4" strokeWidth={2.25} aria-hidden />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
