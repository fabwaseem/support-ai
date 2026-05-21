"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { Home, Sparkles } from "@/lib/icons";

const NAV = [
  { href: "/dashboard" as Route, label: "Dashboard", icon: Home },
  { href: "/dashboard/widgets" as Route, label: "Widgets", icon: Sparkles },
] as const;

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="dash-nav">
      <p className="dash-nav-label">Management</p>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className="dash-nav-link"
            data-active={active ? "true" : "false"}
            onClick={onNavigate}
          >
            <Icon className="dash-nav-icon" size={20} strokeWidth={2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
