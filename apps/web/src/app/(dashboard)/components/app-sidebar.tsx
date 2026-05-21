import { Building2, Home } from "@/lib/icons";
import { NavLink } from "./nav-link";
import { SidebarHeader } from "./sidebar-header";
import { UserMenu, type UserMenuUser } from "./user-menu";

export function AppSidebar({ user }: { user: UserMenuUser }) {
  return (
    <aside className="bg-sidebar text-sidebar-foreground hidden w-[260px] shrink-0 flex-col border-r lg:flex">
      <SidebarHeader />

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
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

      <div className="border-sidebar-border mt-auto border-t p-3">
        <UserMenu user={user} variant="sidebar" />
      </div>
    </aside>
  );
}
