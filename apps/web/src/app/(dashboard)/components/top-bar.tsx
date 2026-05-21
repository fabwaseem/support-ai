"use client";

import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Search } from "@/lib/icons";
import { Breadcrumbs } from "./breadcrumbs";
import { MobileSidebar } from "./mobile-sidebar";
import type { UserMenuUser } from "./user-menu";

const PAGE_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  companies: "Companies",
  widgets: "Widgets",
  conversations: "Conversations",
  settings: "Settings",
  customize: "Customize",
  install: "Install",
  new: "New",
};

function pageTitle(pathname: string) {
  const segment = pathname.split("/").filter(Boolean).at(-1) ?? "dashboard";
  return PAGE_TITLES[segment] ?? "Dashboard";
}

export function TopBar({ user }: { user: UserMenuUser }) {
  const pathname = usePathname();
  const title = pageTitle(pathname);

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b px-4 backdrop-blur-md lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <MobileSidebar user={user} />
        <div className="min-w-0">
          <h1 className="text-foreground truncate text-lg font-semibold tracking-tight lg:text-xl">
            {title}
          </h1>
          <Breadcrumbs />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            type="search"
            placeholder="Search…"
            className="bg-muted/50 h-9 w-52 border-transparent pl-9 lg:w-64"
            disabled
            aria-label="Search"
          />
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground size-9"
          aria-label="Notifications"
          disabled
        >
          <Bell className="size-[18px]" />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
