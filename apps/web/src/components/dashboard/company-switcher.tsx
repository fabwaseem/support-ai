"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Building2, Check, ChevronDown, Loader2, Plus } from "@/lib/icons";
import { useCompany } from "@/lib/company-context";
import { cn } from "@/lib/utils";
import { CreateCompanyModal } from "./create-company-modal";

function companyInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

export function CompanySwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);

  const { companies, selectedCompany, isLoading, selectCompany } = useCompany();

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
    : (selectedCompany?.name ?? "No workspace");

  const subtitle = isLoading
    ? "Please wait"
    : selectedCompany
      ? (selectedCompany.websiteUrl ?? `/${selectedCompany.slug}`)
      : "Create a company to continue";

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-background/60 p-3 text-left transition-colors",
                "hover:border-sidebar-ring/30 hover:bg-background",
                "disabled:cursor-not-allowed disabled:opacity-60",
                open && "border-sidebar-ring/40 bg-background shadow-sm",
              )}
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-label="Switch workspace"
              disabled={isLoading && companies.length === 0}
            >
              <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground">
                {selectedCompany?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedCompany.logoUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <Building2 size={18} strokeWidth={2} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Workspace
                </span>
                <span className="block truncate text-sm font-medium text-sidebar-foreground">
                  {title}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {subtitle}
                </span>
              </span>
              <ChevronDown
                size={18}
                className={cn(
                  "shrink-0 text-muted-foreground transition-transform",
                  open && "rotate-180",
                )}
                aria-hidden
              />
            </button>
          }
        />

        <PopoverContent
          side="top"
          align="start"
          sideOffset={8}
          className="w-[var(--anchor-width)] min-w-[280px] gap-0 p-0"
        >
          <PopoverHeader className="border-b border-border px-4 py-3">
            <PopoverTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workspaces
            </PopoverTitle>
            <p className="text-sm text-muted-foreground">
              {companies.length === 0
                ? "None yet"
                : `${companies.length} ${companies.length === 1 ? "company" : "companies"}`}
            </p>
          </PopoverHeader>

          <div
            className="max-h-64 overflow-y-auto p-1.5"
            role="listbox"
            aria-label="Workspaces"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-muted-foreground">
                <Loader2 size={20} className="animate-spin" />
                Loading…
              </div>
            ) : companies.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-3 py-6 text-sm text-muted-foreground">
                <Building2 size={22} strokeWidth={1.5} className="opacity-40" />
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
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      active && "bg-accent text-accent-foreground",
                      selectingId && !pending && "opacity-50",
                    )}
                    disabled={!!selectingId}
                    onClick={() => void pick(c.id)}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted text-xs font-semibold">
                      {c.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.logoUrl}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        companyInitials(c.name)
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {c.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {c.websiteUrl ?? `/${c.slug}`}
                      </span>
                    </span>
                    {pending ? (
                      <Loader2 size={16} className="shrink-0 animate-spin" />
                    ) : active ? (
                      <Check size={16} className="shrink-0" strokeWidth={2.5} />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-border p-2">
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start"
              onClick={() => {
                setOpen(false);
                setCreateOpen(true);
                onNavigate?.();
              }}
            >
              <Plus size={16} strokeWidth={2.5} />
              Create company
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <CreateCompanyModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
