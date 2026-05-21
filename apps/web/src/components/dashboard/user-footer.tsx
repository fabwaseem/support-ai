"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { signOut } from "@/lib/auth-client";
import { LogOut, UserIcon } from "@/lib/icons";
import { DashMenu } from "./dash-menu";

export type DashUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

function initials(name: string | null | undefined) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserFooter({
  user,
  onNavigate,
}: {
  user: DashUser;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    onNavigate?.();
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="dash-user-trigger"
        data-open={open ? "true" : "false"}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <span className="dash-footer-avatar">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" />
          ) : (
            initials(user.name)
          )}
        </span>
        <span className="dash-footer-text">
          <span className="dash-footer-title">{user.name ?? "Account"}</span>
          <span className="dash-footer-sub">{user.email ?? "Signed in"}</span>
        </span>
      </button>

      <DashMenu
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={btnRef}
        placement="top"
        panelClassName="dash-user-menu"
      >
        <div className="dash-user-menu-head">
          <span className="dash-user-menu-avatar">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" />
            ) : (
              initials(user.name)
            )}
          </span>
          <div className="dash-user-menu-identity">
            <span className="dash-user-menu-name">{user.name ?? "Account"}</span>
            <span className="dash-user-menu-email">{user.email ?? "Signed in"}</span>
          </div>
        </div>
        <div className="dash-menu-sep" />
        <button type="button" className="dash-menu-item" disabled>
          <UserIcon size={16} />
          Profile
        </button>
        <div className="dash-menu-sep" />
        <button
          type="button"
          className="dash-menu-item"
          data-danger="true"
          onClick={() => {
            setOpen(false);
            void handleSignOut();
          }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </DashMenu>
    </>
  );
}
