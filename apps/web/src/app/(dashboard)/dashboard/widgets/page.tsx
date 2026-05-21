"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Code,
  MessagesSquare,
  Palette,
  Plus,
  Search,
  Sparkles,
} from "@/lib/icons";
import { api } from "@/lib/api";
import { useCompany } from "@/lib/company-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CreateWidgetModal } from "@/components/dashboard/widgets/create-widget-modal";
import { WidgetStatusPill } from "@/components/dashboard/widgets/widget-ui";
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
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const total = widgetsQuery.data?.length ?? 0;

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-6 sm:p-8">
          <div
            className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/20 blur-3xl"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Chat widgets
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Widgets
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {widgetsQuery.isLoading
                  ? "Loading…"
                  : `${total} widget${total === 1 ? "" : "s"} in this workspace`}
              </p>
            </div>
            <Button onClick={() => setCreateOpen(true)} size="lg">
              <Plus />
              New widget
            </Button>
          </div>
        </div>

        {total > 0 ? (
          <div className="relative max-w-md">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              placeholder="Search by name, model, or key…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search widgets"
              className={cn(
                "h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm",
                "outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15",
              )}
            />
          </div>
        ) : null}

        {widgetsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl border border-border bg-muted/40"
              />
            ))}
          </div>
        ) : total === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card/50 px-8 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles size={32} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No widgets yet</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Create a chat widget and embed it on your site in minutes.
              </p>
            </div>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus />
              Create your first widget
            </Button>
          </div>
        ) : widgets.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            No widgets match your search.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {widgets.map((widget) => (
              <article
                key={widget.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <Link
                  href={`/dashboard/widgets/${widget.id}` as Route}
                  className="flex gap-4 p-4 text-inherit no-underline"
                >
                  <span
                    className="size-12 shrink-0 rounded-xl border border-black/5 shadow-inner dark:border-white/10"
                    style={{ background: widget.brandColor }}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-base font-semibold text-foreground">
                        {widget.name}
                      </h3>
                      <WidgetStatusPill active={widget.isActive} />
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="font-mono">{widget.model}</span>
                      <span>·</span>
                      <span className="font-mono opacity-80">
                        {widget.publicKey.slice(0, 10)}…
                      </span>
                    </p>
                  </div>
                </Link>
                <div className="flex border-t border-border bg-muted/30">
                  <Link
                    href={`/dashboard/widgets/${widget.id}/customize` as Route}
                    className="flex flex-1 items-center justify-center gap-1.5 border-r border-border py-3 text-xs font-semibold text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                  >
                    <Palette size={14} />
                    Customize
                  </Link>
                  <Link
                    href={`/dashboard/widgets/${widget.id}/install` as Route}
                    className="flex flex-1 items-center justify-center gap-1.5 border-r border-border py-3 text-xs font-semibold text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                  >
                    <Code size={14} />
                    Install
                  </Link>
                  <Link
                    href={
                      `/dashboard/widgets/${widget.id}/conversations` as Route
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 py-3 text-xs font-semibold text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                  >
                    <MessagesSquare size={14} />
                    Chats
                  </Link>
                </div>
              </article>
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
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      }
    >
      <WidgetsPageContent />
    </Suspense>
  );
}
