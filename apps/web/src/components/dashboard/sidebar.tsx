import Link from "next/link";
import { Bot } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { CompanySwitcher } from "./company-switcher";
import { SidebarNav } from "./sidebar-nav";
import { UserFooter, type DashUser } from "./user-footer";

export function DashboardSidebar({ user }: { user: DashUser }) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh max-h-dvh w-64 shrink-0 flex-col overflow-hidden",
        "border-r border-sidebar-border bg-sidebar lg:flex",
      )}
    >
      <Link
        href="/dashboard"
        className="flex items-center gap-2.5 px-5 py-5 text-lg font-bold tracking-tight text-sidebar-foreground no-underline"
      >
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-sidebar-primary to-violet-400 text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/35">
          <Bot size={20} strokeWidth={2.25} />
        </span>
        Vendale
      </Link>
      <SidebarNav />
      <div className="mt-auto flex flex-col gap-2.5 border-t border-sidebar-border p-3.5">
        <CompanySwitcher />
        <UserFooter user={user} />
      </div>
    </aside>
  );
}
