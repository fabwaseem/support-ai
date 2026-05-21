"use client";

import { usePathname } from "next/navigation";
import { Menu } from "@/lib/icons";
import { DashThemeToggle } from "./theme-toggle-dash";

const TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  widgets: "Widgets",
  conversations: "Conversations",
  settings: "Settings",
  customize: "Customize",
  install: "Install",
  new: "New",
};

function pageTitle(pathname: string) {
  if (pathname.startsWith("/dashboard/widgets")) {
    if (pathname.includes("/analytics")) return "Analytics";
    if (pathname.includes("/customize")) return "Customize";
    if (pathname.includes("/install")) return "Install";
    if (pathname.includes("/conversations")) return "Conversations";
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 2) return "Widgets";
    if (parts.length >= 3) return "Widget";
  }
  const segment = pathname.split("/").filter(Boolean).at(-1) ?? "dashboard";
  return TITLES[segment] ?? "Dashboard";
}

export function DashboardHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();

  return (
    <header className="dash-header">
      <div className="dash-header-left">
        <button
          type="button"
          className="dash-icon-btn dash-header-menu-btn"
          aria-label="Open menu"
          onClick={onMenuClick}
        >
          <Menu size={20} />
        </button>
        <h1 className="dash-header-title">{pageTitle(pathname)}</h1>
      </div>

      <div className="dash-header-actions">
        <DashThemeToggle />
      </div>
    </header>
  );
}
