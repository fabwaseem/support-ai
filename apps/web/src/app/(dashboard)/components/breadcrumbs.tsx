"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { ChevronRight } from "@/lib/icons";

const LABELS: Record<string, string> = {
  dashboard: "Overview",
  companies: "Companies",
  widgets: "Widgets",
  new: "New",
  customize: "Customize",
  install: "Install",
  conversations: "Conversations",
  settings: "Settings",
};

function pretty(segment: string) {
  if (LABELS[segment]) return LABELS[segment];
  if (segment.length > 12) return `${segment.slice(0, 8)}…`;
  return segment;
}

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="text-muted-foreground mt-0.5 hidden items-center gap-1.5 text-xs sm:flex">
      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join("/")}` as Route;
        const last = index === segments.length - 1;
        return (
          <div key={href} className="flex items-center gap-1.5">
            {index > 0 ? <ChevronRight className="size-3.5 opacity-60" /> : null}
            {last ? (
              <span className="text-foreground font-medium">
                {pretty(segment)}
              </span>
            ) : (
              <Link href={href} className="hover:text-foreground transition-colors">
                {pretty(segment)}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
