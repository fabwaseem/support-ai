"use client";

import { useState } from "react";
import { Building2, Home, Menu } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavLink } from "./nav-link";
import { SidebarHeader } from "./sidebar-header";
import { UserMenu, type UserMenuUser } from "./user-menu";

export function MobileSidebar({ user }: { user: UserMenuUser }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            className="lg:hidden"
          >
            <Menu className="size-5" />
          </Button>
        }
      />
      <SheetContent
        side="left"
        className="bg-sidebar text-sidebar-foreground flex w-[280px] flex-col p-0"
      >
        <SidebarHeader />
        <nav
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
          onClick={() => setOpen(false)}
        >
          <p className="text-muted-foreground mb-2 px-3 text-[10px] font-semibold tracking-wider uppercase">
            Menu
          </p>
          <NavLink
            href="/dashboard"
            icon={<Home className="size-[18px]" strokeWidth={2} />}
          >
            Dashboard
          </NavLink>
          <NavLink
            href="/companies"
            icon={<Building2 className="size-[18px]" strokeWidth={2} />}
          >
            Companies
          </NavLink>
        </nav>
        <div
          className="border-sidebar-border border-t p-3"
          onClick={() => setOpen(false)}
        >
          <UserMenu user={user} variant="sidebar" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
