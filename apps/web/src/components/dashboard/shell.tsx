"use client";

import { useState } from "react";
import { CompanyProvider } from "@/lib/company-context";
import { CompanyGate } from "./company-gate";
import { DashboardHeader } from "./header";
import { MobileDrawer } from "./mobile-drawer";
import { DashboardSidebar } from "./sidebar";
import type { DashUser } from "./user-footer";

export function DashboardShell({
  user,
  children,
}: {
  user: DashUser;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <CompanyProvider>
      <CompanyGate>
        <div className="dash-root flex min-h-screen">
          <DashboardSidebar user={user} />
          <div className="dash-main">
            <DashboardHeader onMenuClick={() => setMobileOpen(true)} />
            <main className="dash-content">{children}</main>
          </div>
          <MobileDrawer
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            user={user}
          />
        </div>
      </CompanyGate>
    </CompanyProvider>
  );
}
