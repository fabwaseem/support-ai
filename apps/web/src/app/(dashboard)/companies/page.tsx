"use client";

import Link from "next/link";
import type { Route } from "next";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import { Building2, ExternalLink, Plus } from "@/lib/icons";
import type { Company } from "@/types";

export default function CompaniesPage() {
  const { data, isLoading } = useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => (await api.get<Company[]>("/v1/companies")).data,
  });
  const companies = data ?? [];

  if (isLoading) {
    return (
      <>
        <PageHeader title="Companies" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full" />
          ))}
        </div>
      </>
    );
  }

  if (companies.length === 0) {
    return (
      <>
        <PageHeader title="Companies" />
        <EmptyState
          icon={Building2}
          title="No companies yet"
          description="Create your first company to start configuring widgets."
          action={
            <Button render={<Link href="/companies/new" />}>
              <Plus className="mr-2 size-4" />
              Create company
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Companies"
        description="A company groups widgets, branding, and conversations."
        actions={
          <Button render={<Link href="/companies/new" />}>
            <Plus className="mr-2 size-4" />
            New company
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((company) => (
          <CompanyCard key={company.id} company={company} />
        ))}
      </div>
    </>
  );
}

function CompanyCard({ company }: { company: Company }) {
  const href = `/companies/${company.id}` as Route;
  return (
    <Link href={href} className="group">
      <Card className="hover:border-border h-full p-5 transition hover:shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-muted flex size-10 items-center justify-center overflow-hidden rounded-md">
            {company.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={company.logoUrl}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              <Building2 className="text-muted-foreground size-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-foreground truncate font-medium">
              {company.name}
            </div>
            {company.websiteUrl ? (
              <div className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                <ExternalLink className="size-3" />
                {company.websiteUrl}
              </div>
            ) : (
              <div className="text-muted-foreground text-xs">
                /{company.slug}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
