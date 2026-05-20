"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import { ExternalLink, MessagesSquare, Plus, Settings } from "@/lib/icons";
import type { CompanyDetail, Widget } from "@/types";

export default function CompanyDetailPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = use(params);

  const companyQuery = useQuery<CompanyDetail>({
    queryKey: ["companies", companyId],
    queryFn: async () =>
      (await api.get<CompanyDetail>(`/v1/companies/${companyId}`)).data,
  });

  const widgetsQuery = useQuery<Widget[]>({
    queryKey: ["widgets", companyId],
    queryFn: async () =>
      (
        await api.get<Widget[]>(
          `/v1/companies/${companyId}/widgets`,
        )
      ).data,
  });

  if (companyQuery.isLoading) {
    return (
      <>
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </>
    );
  }

  if (companyQuery.isError || !companyQuery.data) {
    return (
      <EmptyState
        icon={MessagesSquare}
        title="Company not found"
        description="You may have removed this company, or it never existed."
        action={
          <Button variant="outline" render={<Link href="/companies" />}>
            Back to companies
          </Button>
        }
      />
    );
  }

  const company = companyQuery.data;
  const widgets = widgetsQuery.data ?? [];

  return (
    <>
      <PageHeader
        title={company.name}
        description={company.websiteUrl ?? `/${company.slug}`}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              render={
                <Link
                  href={`/companies/${company.id}/settings` as Route}
                />
              }
            >
              <Settings className="mr-2 size-4" />
              Settings
            </Button>
            <Button
              render={
                <Link
                  href={`/companies/${company.id}/widgets/new` as Route}
                />
              }
            >
              <Plus className="mr-2 size-4" />
              New widget
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="text-muted-foreground text-xs uppercase tracking-wide">
            Widgets
          </div>
          <div className="text-foreground mt-1 text-2xl font-semibold">
            {company._count?.widgets ?? widgets.length}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-muted-foreground text-xs uppercase tracking-wide">
            Slug
          </div>
          <div className="text-foreground mt-1 font-mono text-sm">
            {company.slug}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-muted-foreground text-xs uppercase tracking-wide">
            Website
          </div>
          <div className="text-foreground mt-1 truncate text-sm">
            {company.websiteUrl ? (
              <a
                href={company.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:underline"
              >
                <ExternalLink className="size-3" />
                {company.websiteUrl}
              </a>
            ) : (
              <span className="text-muted-foreground">Not set</span>
            )}
          </div>
        </Card>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-foreground text-lg font-semibold">Widgets</h2>
      </div>

      {widgets.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="No widgets yet"
          description="Create your first widget for this company."
          action={
            <Button
              render={
                <Link
                  href={`/companies/${company.id}/widgets/new` as Route}
                />
              }
            >
              <Plus className="mr-2 size-4" />
              New widget
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {widgets.map((widget) => (
            <WidgetCard
              key={widget.id}
              widget={widget}
              companyId={company.id}
            />
          ))}
        </div>
      )}
    </>
  );
}

function WidgetCard({
  widget,
  companyId,
}: {
  widget: Widget;
  companyId: string;
}) {
  const href =
    `/companies/${companyId}/widgets/${widget.id}` as Route;
  return (
    <Link href={href}>
      <Card className="hover:border-border h-full p-5 transition hover:shadow-md">
        <div className="flex items-center gap-3">
          <span
            className="size-9 rounded-md"
            style={{ backgroundColor: widget.brandColor }}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="text-foreground truncate font-medium">
              {widget.name}
            </div>
            <div className="text-muted-foreground text-xs">
              {widget.isActive ? "Active" : "Inactive"} ·{" "}
              <span className="font-mono">{widget.model}</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
