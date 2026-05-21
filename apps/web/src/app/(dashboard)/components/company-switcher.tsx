"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { Building2, Check, ChevronDown, Plus } from "@/lib/icons";
import { cn } from "@/lib/utils";

type Company = {
  id: string;
  name: string;
  slug: string;
};

function useCompanies() {
  return useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => {
      const { data } = await api.get<Company[]>("/v1/companies");
      return data;
    },
  });
}

function useActiveCompanyId() {
  const pathname = usePathname();
  const match = pathname.match(/^\/companies\/([^/]+)/);
  return match?.[1] ?? null;
}

function CompanyMenuItems({
  list,
  activeId,
  onSelect,
}: {
  list: Company[];
  activeId: string | null;
  onSelect?: () => void;
}) {
  const router = useRouter();

  if (list.length === 0) {
    return <DropdownMenuItem disabled>No companies yet</DropdownMenuItem>;
  }

  return list.map((company) => (
    <DropdownMenuItem
      key={company.id}
      onClick={() => {
        router.push(`/companies/${company.id}` as Route);
        onSelect?.();
      }}
    >
      <Building2 className="size-4 opacity-70" />
      <span className="truncate">{company.name}</span>
      {activeId === company.id ? (
        <Check className="text-primary ml-auto size-4" />
      ) : null}
    </DropdownMenuItem>
  ));
}

export function CompanySwitcher({
  variant = "header",
}: {
  variant?: "header" | "sidebar";
}) {
  const router = useRouter();
  const activeId = useActiveCompanyId();
  const { data: companies, isLoading } = useCompanies();
  const list = companies ?? [];
  const active = list.find((c) => c.id === activeId);
  const label = isLoading
    ? "Loading…"
    : list.length === 0
      ? "Select company"
      : (active?.name ?? "All companies");

  if (variant === "sidebar") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className={cn(
                "hover:bg-sidebar-accent flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors",
                "bg-sidebar-accent/60",
              )}
            >
              <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                <Building2 className="size-4" strokeWidth={2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase">
                  Company
                </span>
                <span className="text-sidebar-foreground block truncate text-sm font-semibold">
                  {label}
                </span>
              </span>
              <ChevronDown className="text-muted-foreground size-4 shrink-0 opacity-70" />
            </button>
          }
        />
        <DropdownMenuContent align="start" className="min-w-[240px]">
          <CompanyMenuItems list={list} activeId={activeId} />
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/companies/new" />}>
            <Plus className="size-4" />
            Create company
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push("/companies" as Route)}>
            <Building2 className="size-4 opacity-70" />
            View all companies
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm">
            <Building2 className="size-4" />
            <span className="hidden max-w-[140px] truncate sm:inline">
              {label}
            </span>
            <ChevronDown className="size-4 opacity-60" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-[220px]">
        <CompanyMenuItems list={list} activeId={activeId} />
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/companies/new" />}>
          <Plus className="size-4" />
          Create company
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
