import Link from "next/link";
import { Bot } from "@/lib/icons";
import { CompanyFooter } from "./company-footer";
import { SidebarNav } from "./sidebar-nav";
import { UserFooter, type DashUser } from "./user-footer";

export function DashboardSidebar({ user }: { user: DashUser }) {
  return (
    <aside className="dash-sidebar">
      <Link href="/dashboard" className="dash-brand">
        <span className="dash-brand-mark">
          <Bot size={20} strokeWidth={2.25} />
        </span>
        Vendale
      </Link>
      <SidebarNav />
      <div className="dash-sidebar-footer">
        <CompanyFooter />
        <UserFooter user={user} />
      </div>
    </aside>
  );
}
