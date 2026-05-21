import { ThemeToggle } from "@/components/theme-toggle";
import { Breadcrumbs } from "./breadcrumbs";
import { CompanySwitcher } from "./company-switcher";
import { MobileSidebar } from "./mobile-sidebar";
import { UserMenu, type UserMenuUser } from "./user-menu";

export function TopBar({ user }: { user: UserMenuUser }) {
  return (
    <header className="bg-background sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <MobileSidebar />
        <Breadcrumbs />
      </div>
      <div className="flex items-center gap-2">
        <CompanySwitcher />
        <ThemeToggle />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
