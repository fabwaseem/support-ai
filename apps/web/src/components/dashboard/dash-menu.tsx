"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function DashMenu({
  open,
  onClose,
  anchorRef,
  children,
  placement = "top",
  panelClassName = "dash-menu",
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  children: ReactNode;
  placement?: "top" | "bottom";
  panelClassName?: string;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const anchor = anchorRef.current;
  const rect = anchor?.getBoundingClientRect();
  const style: React.CSSProperties = rect
    ? {
        left: Math.max(12, rect.left),
        width: Math.max(rect.width, 220),
        ...(placement === "top"
          ? { bottom: window.innerHeight - rect.top + 8 }
          : { top: rect.bottom + 8 }),
      }
    : { left: 12, bottom: 80 };

  return createPortal(
    <>
      <div className="dash-menu-backdrop" onClick={onClose} aria-hidden />
      <div
        ref={menuRef}
        className={panelClassName}
        style={style}
        role="menu"
      >
        {children}
      </div>
    </>,
    document.body,
  );
}
