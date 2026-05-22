"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { Home, Settings, Sparkles } from "@/lib/icons";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard" as Route, label: "Dashboard", icon: Home },
  { href: "/dashboard/widgets" as Route, label: "Widgets", icon: Sparkles },
  { href: "/dashboard/settings" as Route, label: "Settings", icon: Settings },
] as const;

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3.5 py-2">
      <p className="px-3 pb-2.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Management
      </p>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "mb-1 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/30"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
            onClick={onNavigate}
          >
            <Icon size={20} strokeWidth={2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
