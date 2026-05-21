"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Bot, X } from "@/lib/icons";
import { CompanyFooter } from "./company-footer";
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
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div className="dash-drawer-backdrop" onClick={onClose} aria-hidden />
      <div className="dash-drawer" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <Link href="/dashboard" className="dash-brand p-0" onClick={onClose}>
            <span className="dash-brand-mark">
              <Bot size={20} strokeWidth={2.25} />
            </span>
            Vendale
          </Link>
          <button
            type="button"
            className="dash-icon-btn"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <SidebarNav onNavigate={onClose} />
        <div className="dash-sidebar-footer mt-auto">
          <CompanyFooter onNavigate={onClose} />
          <UserFooter user={user} onNavigate={onClose} />
        </div>
      </div>
    </>
  );
}
