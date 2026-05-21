"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Code,
  MessagesSquare,
  Palette,
  Plus,
  Search,
  Sparkles,
} from "@/lib/icons";
import { api } from "@/lib/api";
import { useCompany } from "@/lib/company-context";
import { CreateWidgetModal } from "@/components/dashboard/widgets/create-widget-modal";
import { WidgetEmpty, WidgetStatusPill } from "@/components/dashboard/widgets/widget-ui";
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
    return <div className="wks-loading" />;
  }

  const total = widgetsQuery.data?.length ?? 0;

  return (
    <>
      <div className="wks-page">
        <div className="wks-hero">
          <div className="wks-hero-glow" aria-hidden />
          <div className="wks-hero-inner">
            <div>
              <p className="wks-hero-eyebrow">Workspace</p>
              <h1 className="wks-hero-title">Widgets</h1>
              <p className="wks-hero-sub">
                {widgetsQuery.isLoading
                  ? "Loading…"
                  : `${total} embeddable chat widget${total === 1 ? "" : "s"}`}
              </p>
            </div>
            <button
              type="button"
              className="dash-btn-primary"
              onClick={() => setCreateOpen(true)}
            >
              <Plus size={18} />
              New widget
            </button>
          </div>
        </div>

        {total > 0 ? (
          <div className="wks-search">
            <Search size={18} className="wks-search-icon" />
            <input
              type="search"
              className="wks-search-input"
              placeholder="Search by name, model, or key…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search widgets"
            />
          </div>
        ) : null}

        {widgetsQuery.isLoading ? (
          <div className="wks-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="wks-skel" style={{ height: 168 }} />
            ))}
          </div>
        ) : total === 0 ? (
          <WidgetEmpty
            icon={<Sparkles size={32} strokeWidth={1.5} />}
            title="No widgets yet"
            description="Create your first chat widget and embed it on your site in a few minutes."
            action={
              <button
                type="button"
                className="dash-btn-primary"
                onClick={() => setCreateOpen(true)}
              >
                <Plus size={18} />
                Create widget
              </button>
            }
          />
        ) : widgets.length === 0 ? (
          <div className="dash-panel" style={{ padding: 24, textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: 14, color: "var(--dash-muted)" }}>
              No widgets match your search.
            </p>
          </div>
        ) : (
          <div className="wks-grid">
            {widgets.map((widget) => (
              <article key={widget.id} className="wks-card">
                <Link
                  href={`/dashboard/widgets/${widget.id}` as Route}
                  className="wks-card-main"
                >
                  <span
                    className="wks-card-swatch"
                    style={{ background: widget.brandColor }}
                    aria-hidden
                  />
                  <div className="wks-card-body">
                    <div className="wks-card-head">
                      <h2 className="wks-card-name">{widget.name}</h2>
                      <WidgetStatusPill active={widget.isActive} />
                    </div>
                    <p className="wks-card-meta">
                      {widget.model} · {widget.publicKey.slice(0, 12)}…
                    </p>
                  </div>
                </Link>
                <div className="wks-card-actions">
                  <Link
                    href={`/dashboard/widgets/${widget.id}/analytics` as Route}
                    className="wks-card-action"
                  >
                    <BarChart3 size={14} />
                    Analytics
                  </Link>
                  <Link
                    href={`/dashboard/widgets/${widget.id}/customize` as Route}
                    className="wks-card-action"
                  >
                    <Palette size={14} />
                    Style
                  </Link>
                  <Link
                    href={`/dashboard/widgets/${widget.id}/install` as Route}
                    className="wks-card-action"
                  >
                    <Code size={14} />
                    Install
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
    <Suspense fallback={<div className="wks-loading" />}>
      <WidgetsPageContent />
    </Suspense>
  );
}
