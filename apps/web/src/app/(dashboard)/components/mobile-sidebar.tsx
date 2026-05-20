"use client";

import { useState } from "react";
import { Bot, Building2, Home, MessageSquare } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavLink } from "./nav-link";

export function MobileSidebar() {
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
            <MessageSquare className="size-5" />
          </Button>
        }
      />
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b px-4 py-4">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Bot className="size-5" />
            Support AI
          </SheetTitle>
        </SheetHeader>
        <nav
          className="flex-1 space-y-1 p-3"
          onClick={() => setOpen(false)}
        >
          <NavLink
            href="/dashboard"
            icon={<Home className="size-4" strokeWidth={1.75} />}
          >
            Overview
          </NavLink>
          <NavLink
            href="/companies"
            icon={<Building2 className="size-4" strokeWidth={1.75} />}
          >
            Companies
          </NavLink>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
