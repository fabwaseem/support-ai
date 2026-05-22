"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Code,
  Palette,
  Plus,
  Search,
  Sparkles,
} from "@/lib/icons";
import { api } from "@/lib/api";
import { useCompany } from "@/lib/company-context";
import { CreateWidgetModal } from "@/components/dashboard/widgets/create-widget-modal";
import {
  WidgetCard,
  WidgetEmpty,
  WidgetLoading,
  WidgetSkeleton,
} from "@/components/dashboard/widgets/widget-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Widget } from "@/types";

function WidgetsPageContent() {
  const searchParams = useSearchParams();
  const { isLoading: companyLoading, needsCompany } = useCompany();
  const [createOpen, setCreateOpen] = useState(
    searchParams.get("create") === "1",
  );
  const [query, setQuery] = useState("");

  const widgetsQuery = useQuery<Widget[]>({
    queryKey: ["widgets"],
    queryFn: async () => (await api.get<Widget[]>("/v1/widgets")).data,
    enabled: !companyLoading && !needsCompany,
  });

  const widgets = useMemo(() => {
    const list = widgetsQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.publicKey.toLowerCase().includes(q) ||
        w.model.toLowerCase().includes(q),
    );
  }, [widgetsQuery.data, query]);

  if (companyLoading || needsCompany) {
    return <WidgetLoading />;
  }

  const total = widgetsQuery.data?.length ?? 0;

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-primary text-xs font-semibold tracking-wider uppercase">
              Workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Widgets
            </h1>
            <p className="text-muted-foreground mt-1.5 text-sm">
              {widgetsQuery.isLoading
                ? "Loading…"
                : `${total} embeddable chat widget${total === 1 ? "" : "s"}`}
            </p>
          </div>
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New widget
          </Button>
        </div>

        {total > 0 ? (
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              type="search"
              className="bg-background h-10 pl-9"
              placeholder="Search by name, model, or key…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search widgets"
            />
          </div>
        ) : null}

        {widgetsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <WidgetSkeleton key={i} className="h-[188px]" />
            ))}
          </div>
        ) : total === 0 ? (
          <WidgetEmpty
            icon={<Sparkles size={32} strokeWidth={1.5} />}
            title="No widgets yet"
            description="Create your first chat widget and embed it on your site in a few minutes."
            action={
              <Button type="button" onClick={() => setCreateOpen(true)}>
                <Plus className="size-4" />
                Create widget
              </Button>
            }
          />
        ) : widgets.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-muted-foreground text-sm">
                No widgets match your search.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {widgets.map((widget) => (
              <WidgetCard
                key={widget.id}
                widget={widget}
                icons={{
                  analytics: <BarChart3 />,
                  style: <Palette />,
                  install: <Code />,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <CreateWidgetModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}

export default function WidgetsPage() {
  return (
    <Suspense fallback={<WidgetLoading />}>
      <WidgetsPageContent />
    </Suspense>
  );
}
