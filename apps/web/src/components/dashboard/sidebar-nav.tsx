"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { Building2, Home } from "@/lib/icons";

const NAV = [
  { href: "/dashboard" as Route, label: "Dashboard", icon: Home },
  { href: "/companies" as Route, label: "Companies", icon: Building2 },
] as const;

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="dash-nav">
      <p className="dash-nav-label">Management</p>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active =
          pathname === href ||
          (href !== "/dashboard" && pathname.startsWith(`${href}/`));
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
