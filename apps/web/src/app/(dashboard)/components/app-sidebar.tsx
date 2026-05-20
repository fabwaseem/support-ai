import { Bot, Building2, Home } from "@/lib/icons";
import { NavLink } from "./nav-link";

export function AppSidebar() {
  return (
    <aside className="bg-sidebar text-sidebar-foreground hidden w-60 shrink-0 border-r lg:flex lg:flex-col">
      <div className="text-sidebar-foreground flex h-16 items-center gap-2 border-b px-4 font-semibold">
        <Bot className="size-5" />
        Support AI
      </div>
      <nav className="flex-1 space-y-1 p-3">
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
    </aside>
  );
}
