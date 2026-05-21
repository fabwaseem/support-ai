import Link from "next/link";
import { Bot } from "@/lib/icons";
import { CompanySwitcher } from "./company-switcher";

export function SidebarHeader() {
  return (
    <div className="border-sidebar-border space-y-4 border-b p-4">
      <Link
        href="/dashboard"
        className="text-sidebar-foreground flex items-center gap-2.5 font-semibold tracking-tight"
      >
        <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg shadow-sm">
          <Bot className="size-[18px]" strokeWidth={2.25} />
        </span>
        <span className="text-lg">Vendale</span>
      </Link>
      <CompanySwitcher variant="sidebar" />
    </div>
  );
}
