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
        <div className="flex h-dvh max-h-dvh min-h-screen overflow-hidden bg-background">
          <DashboardSidebar user={user} />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <DashboardHeader onMenuClick={() => setMobileOpen(true)} />
            <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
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
