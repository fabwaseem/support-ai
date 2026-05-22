"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, Moon, Sun } from "@/lib/icons";
import { cn } from "@/lib/utils";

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
    if (pathname.endsWith("/customize")) return "Customize";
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
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-4",
        "border-b border-border/60 bg-background/80 px-4 backdrop-blur-md lg:px-6",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          aria-label="Open menu"
          onClick={onMenuClick}
        >
          <Menu size={20} />
        </Button>
        <h1 className="truncate text-base font-semibold tracking-tight">
          {pageTitle(pathname)}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={
            mounted && resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          disabled={!mounted}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
      </div>
    </header>
  );
}
