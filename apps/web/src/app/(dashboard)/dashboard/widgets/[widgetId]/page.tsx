"use client";

import Link from "next/link";
import type { Route } from "next";
import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  BarChart3,
  Code,
  Copy,
  Loader2,
  MessagesSquare,
  Palette,
  Trash2,
} from "@/lib/icons";
import type { Widget } from "@/types";

export default function WidgetOverviewPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const widgetQuery = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  const toggleActive = useMutation({
    mutationFn: async (next: boolean) => {
      const { data } = await api.patch<Widget>(`/v1/widgets/${widgetId}`, {
        isActive: next,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["widget", widgetId], data);
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast.success(data.isActive ? "Widget is live" : "Widget paused");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not update");
    },
  });

  if (widgetQuery.isLoading || !widgetQuery.data) {
    return (
      <div className="dash-loading-screen">
        <div className="dash-loading-spinner" />
      </div>
    );
  }

  const widget = widgetQuery.data;

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(widget.publicKey);
      toast.success("Public key copied");
    } catch {
      toast.error("Could not copy");
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/v1/widgets/${widget.id}`);
      await queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast.success("Widget deleted");
      router.push("/dashboard/widgets" as Route);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  return (
    <div className="dash-widget-overview">
      <div className="dash-widget-overview-grid">
        <div className="dash-panel dash-widget-overview-main">
          <div className="dash-widget-overview-actions">
            <Link
              href={`/dashboard/widgets/${widgetId}/analytics` as Route}
              className="dash-btn-primary dash-btn-sm"
            >
              <BarChart3 size={16} />
              Analytics
            </Link>
            <Link
              href={`/dashboard/widgets/${widgetId}/customize` as Route}
              className="dash-outline-btn"
            >
              <Palette size={16} />
              Customize
            </Link>
            <Link
              href={`/dashboard/widgets/${widgetId}/install` as Route}
              className="dash-outline-btn"
            >
              <Code size={16} />
              Install
            </Link>
            <Link
              href={`/dashboard/widgets/${widgetId}/conversations` as Route}
              className="dash-outline-btn"
            >
              <MessagesSquare size={16} />
              Conversations
            </Link>
          </div>

          <div className="dash-widget-kv-grid">
            <div className="dash-widget-kv">
              <span className="dash-widget-kv-label">Public key</span>
              <div className="dash-widget-kv-value-row">
                <code>{widget.publicKey}</code>
                <button
                  type="button"
                  className="dash-icon-btn"
                  aria-label="Copy public key"
                  onClick={() => void copyKey()}
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>
            <div className="dash-widget-kv">
              <span className="dash-widget-kv-label">Model</span>
              <span className="dash-widget-kv-value font-mono">
                {widget.model}
              </span>
            </div>
            <div className="dash-widget-kv">
              <span className="dash-widget-kv-label">Temperature</span>
              <span className="dash-widget-kv-value">{widget.temperature}</span>
            </div>
            <div className="dash-widget-kv">
              <span className="dash-widget-kv-label">Max tokens</span>
              <span className="dash-widget-kv-value">{widget.maxTokens}</span>
            </div>
            <div className="dash-widget-kv dash-widget-kv-wide">
              <span className="dash-widget-kv-label">Allowed origins</span>
              <span className="dash-widget-kv-value">
                {widget.allowedOrigins.length === 0
                  ? "Any origin (open)"
                  : widget.allowedOrigins.join(", ")}
              </span>
            </div>
          </div>

          <div className="dash-widget-toggle-row">
            <div>
              <p className="dash-widget-toggle-title">Widget status</p>
              <p className="dash-widget-toggle-sub">
                Pause to stop new conversations while keeping the embed on your
                site.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={widget.isActive}
              className="dash-switch"
              data-on={widget.isActive ? "true" : "false"}
              disabled={toggleActive.isPending}
              onClick={() => toggleActive.mutate(!widget.isActive)}
            />
          </div>

          <div className="dash-widget-danger-zone">
            <button
              type="button"
              className="dash-btn-danger-outline"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={16} />
              Delete widget
            </button>
          </div>
        </div>
      </div>

      {deleteOpen ? (
        <div className="dash-modal-root">
          <div
            className="dash-modal-backdrop"
            onClick={() => !deleting && setDeleteOpen(false)}
            aria-hidden
          />
          <div className="dash-modal dash-modal-sm" role="alertdialog">
            <div className="dash-modal-header">
              <div>
                <h2>Delete {widget.name}?</h2>
                <p>
                  All conversations and knowledge documents will be removed.
                  This cannot be undone.
                </p>
              </div>
            </div>
            <div className="dash-modal-footer-row">
              <button
                type="button"
                className="dash-outline-btn"
                disabled={deleting}
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="dash-btn-danger"
                disabled={deleting}
                onClick={() => void handleDelete()}
              >
                {deleting ? <Loader2 size={16} className="dash-spin" /> : null}
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
