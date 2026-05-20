"use client";

import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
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
import { Building2, ChevronDown, Plus } from "@/lib/icons";

type Company = {
  id: string;
  name: string;
  slug: string;
};

export function CompanySwitcher() {
  const router = useRouter();
  const { data: companies, isLoading } = useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => {
      const { data } = await api.get<Company[]>("/v1/companies");
      return data;
    },
  });

  const list = companies ?? [];
  const label = isLoading
    ? "Loading…"
    : list.length === 0
      ? "No companies"
      : (list[0]?.name ?? "Companies");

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
        {list.length === 0 ? (
          <DropdownMenuItem disabled>No companies yet</DropdownMenuItem>
        ) : (
          list.map((company) => (
            <DropdownMenuItem
              key={company.id}
              onClick={() =>
                router.push(`/companies/${company.id}` as Route)
              }
            >
              <Building2 className="size-4 opacity-70" />
              <span className="truncate">{company.name}</span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/companies/new" />}>
          <Plus className="size-4" />
          Create company
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
