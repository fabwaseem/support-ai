"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Building2, Check, ChevronDown, Loader2, Plus } from "@/lib/icons";
import { useCompany } from "@/lib/company-context";
import { CreateCompanyModal } from "./create-company-modal";

function companyInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

export function CompanySwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);

  const {
    companies,
    selectedCompany,
    isLoading,
    selectCompany,
  } = useCompany();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function pick(id: string) {
    if (selectingId || selectedCompany?.id === id) {
      setOpen(false);
      return;
    }
    setSelectingId(id);
    try {
      await selectCompany(id);
      setOpen(false);
      onNavigate?.();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not switch workspace";
      toast.error(message);
    } finally {
      setSelectingId(null);
    }
  }

  const title = isLoading
    ? "Loading workspaces…"
    : selectedCompany?.name ?? "No workspace";

  const subtitle = isLoading
    ? "Please wait"
    : selectedCompany
      ? selectedCompany.websiteUrl ?? `/${selectedCompany.slug}`
      : "Create a company to continue";

  const rect = triggerRef.current?.getBoundingClientRect();
  const panelStyle: React.CSSProperties = rect
    ? {
        left: Math.max(12, rect.left),
        width: Math.max(rect.width, 280),
        bottom: window.innerHeight - rect.top + 10,
      }
    : { left: 14, bottom: 88, width: 280 };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="dash-company-trigger"
        data-open={open ? "true" : "false"}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Switch workspace"
        disabled={isLoading && companies.length === 0}
      >
        <span className="dash-company-trigger-icon" aria-hidden>
          {selectedCompany?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={selectedCompany.logoUrl} alt="" />
          ) : (
            <Building2 size={18} strokeWidth={2} />
          )}
        </span>
        <span className="dash-company-trigger-text">
          <span className="dash-company-trigger-label">Workspace</span>
          <span className="dash-company-trigger-title">{title}</span>
          <span className="dash-company-trigger-sub">{subtitle}</span>
        </span>
        <ChevronDown
          size={18}
          className="dash-company-trigger-chevron"
          aria-hidden
        />
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <>
              <div
                className="dash-company-backdrop"
                onClick={() => setOpen(false)}
                aria-hidden
              />
              <div
                className="dash-company-panel"
                style={panelStyle}
                role="listbox"
                aria-label="Workspaces"
              >
                <div className="dash-company-panel-head">
                  <div>
                    <p className="dash-company-panel-eyebrow">Workspaces</p>
                    <p className="dash-company-panel-meta">
                      {companies.length === 0
                        ? "None yet"
                        : `${companies.length} ${companies.length === 1 ? "company" : "companies"}`}
                    </p>
                  </div>
                </div>

                <div className="dash-company-panel-list">
                  {isLoading ? (
                    <div className="dash-company-panel-empty">
                      <Loader2 size={20} className="dash-spin" />
                      Loading…
                    </div>
                  ) : companies.length === 0 ? (
                    <div className="dash-company-panel-empty">
                      <Building2 size={22} strokeWidth={1.5} opacity={0.4} />
                      <span>No workspaces yet</span>
                    </div>
                  ) : (
                    companies.map((c) => {
                      const active = c.isSelected;
                      const pending = selectingId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className="dash-company-option"
                          data-active={active ? "true" : "false"}
                          disabled={!!selectingId}
                          onClick={() => void pick(c.id)}
                        >
                          <span className="dash-company-option-badge">
                            {c.logoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={c.logoUrl} alt="" />
                            ) : (
                              companyInitials(c.name)
                            )}
                          </span>
                          <span className="dash-company-option-body">
                            <span className="dash-company-option-name">
                              {c.name}
                            </span>
                            <span className="dash-company-option-sub">
                              {c.websiteUrl ?? `/${c.slug}`}
                            </span>
                          </span>
                          {pending ? (
                            <Loader2
                              size={16}
                              className="dash-company-option-status dash-spin"
                            />
                          ) : active ? (
                            <Check
                              size={16}
                              className="dash-company-option-status"
                              strokeWidth={2.5}
                            />
                          ) : null}
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="dash-company-panel-foot">
                  <button
                    type="button"
                    className="dash-company-create-btn"
                    onClick={() => {
                      setOpen(false);
                      setCreateOpen(true);
                      onNavigate?.();
                    }}
                  >
                    <Plus size={16} strokeWidth={2.5} />
                    Create company
                  </button>
                </div>
              </div>
            </>,
            document.body,
          )
        : null}

      <CreateCompanyModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
