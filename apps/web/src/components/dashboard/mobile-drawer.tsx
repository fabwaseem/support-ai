"use client";

import Link from "next/link";
import { Bot } from "@/lib/icons";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CompanySwitcher } from "./company-switcher";
import { SidebarNav } from "./sidebar-nav";
import { UserFooter, type DashUser } from "./user-footer";

export function MobileDrawer({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: DashUser;
}) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="left"
        showCloseButton
        className="flex w-64 flex-col gap-0 border-sidebar-border bg-sidebar p-0"
      >
        <SheetHeader className="border-b border-sidebar-border px-5 py-4">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-sidebar-foreground no-underline"
            onClick={onClose}
          >
            <span className="flex size-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-sidebar-primary to-violet-400 text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/35">
              <Bot size={20} strokeWidth={2.25} />
            </span>
            Vendale
          </Link>
        </SheetHeader>

        <SidebarNav onNavigate={onClose} />

        <div className="mt-auto flex flex-col gap-2.5 border-t border-sidebar-border p-3.5">
          <CompanySwitcher onNavigate={onClose} />
          <UserFooter user={user} onNavigate={onClose} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
