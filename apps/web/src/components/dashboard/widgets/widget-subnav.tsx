"use client";

import type { CSSProperties } from "react";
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
    <header className="wks-header">
      <div className="wks-header-top">
        <Link href={"/dashboard/widgets" as Route} className="wks-back">
          <ChevronLeft size={16} strokeWidth={2.5} />
          Widgets
        </Link>
      </div>
      <div className="wks-header-main">
        <span
          className="wks-header-swatch"
          style={{ background: brandColor }}
          aria-hidden
        />
        <div className="wks-header-meta">
          <h1 className="wks-header-title">{widgetName}</h1>
          <WidgetStatusPill active={isActive} />
        </div>
      </div>
      <nav
        className="wks-tabs"
        aria-label="Widget sections"
        style={{ "--wks-accent": brandColor } as CSSProperties}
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
              className="wks-tab"
              data-active={active ? "true" : "false"}
              aria-current={active ? "page" : undefined}
            >
              <span className="wks-tab-icon" aria-hidden>
                <Icon size={15} strokeWidth={2.25} />
              </span>
              <span className="wks-tab-label">{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
