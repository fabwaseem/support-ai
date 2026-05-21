"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Code,
  MessagesSquare,
  Palette,
  Sparkles,
} from "@/lib/icons";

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
  isActive,
}: {
  widgetId: string;
  widgetName: string;
  isActive: boolean;
}) {
  const pathname = usePathname();
  const base = `/dashboard/widgets/${widgetId}`;

  return (
    <div className="dash-widget-subnav-wrap">
      <div className="dash-widget-subnav-head">
        <Link href={"/dashboard/widgets" as Route} className="dash-widget-back">
          ← All widgets
        </Link>
        <div className="dash-widget-subnav-title-row">
          <h2 className="dash-widget-subnav-title">{widgetName}</h2>
          <span
            className="dash-widget-status-pill"
            data-active={isActive ? "true" : "false"}
          >
            {isActive ? "Live" : "Paused"}
          </span>
        </div>
      </div>
      <nav className="dash-widget-subnav" aria-label="Widget sections">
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
              className="dash-widget-subnav-link"
              data-active={active ? "true" : "false"}
            >
              <Icon size={16} strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
