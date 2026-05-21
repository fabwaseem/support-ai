"use client";

import type { Route } from "next";
import { use, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Copy } from "@/lib/icons";
import { WidgetDeleteModal } from "@/components/dashboard/widgets/widget-delete-modal";
import { WidgetGetStarted } from "@/components/dashboard/widgets/widget-get-started";
import {
  WidgetKv,
  WidgetKvGrid,
  WidgetSection,
} from "@/components/dashboard/widgets/widget-ui";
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

  if (widgetQuery.isLoading || !widgetQuery.data) {
    return null;
  }

  const widget = widgetQuery.data;
  const base = `/dashboard/widgets/${widgetId}`;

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
    <div className="wks-overview-grid">
      <WidgetSection
        className="wks-overview-span-2"
        title="Get started"
        description="Set up, verify install, and go live"
      >
        <WidgetGetStarted
          widget={widget}
          widgetId={widgetId}
          base={base}
        />
      </WidgetSection>

      <WidgetSection title="Configuration" description="Technical details">
        <WidgetKvGrid>
          <WidgetKv label="Public key">
            <div className="wks-kv-row">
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
          </WidgetKv>
          <WidgetKv label="AI model">
            <code>{widget.model}</code>
          </WidgetKv>
          <WidgetKv label="Temperature">{widget.temperature}</WidgetKv>
          <WidgetKv label="Max tokens">{widget.maxTokens}</WidgetKv>
          <WidgetKv label="Position">
            {widget.position === "bottom-right" ? "Bottom right" : "Bottom left"}
          </WidgetKv>
          <WidgetKv label="RAG">
            {widget.ragEnabled ? `On · top ${widget.ragTopK}` : "Off"}
          </WidgetKv>
          <WidgetKv label="Allowed origins" wide>
            {widget.allowedOrigins.length === 0
              ? "Any origin (open — use only for testing)"
              : widget.allowedOrigins.join(", ")}
          </WidgetKv>
        </WidgetKvGrid>
      </WidgetSection>

      <div className="wks-danger wks-overview-span-2">
        <p className="wks-danger-title">Danger zone</p>
        <p className="wks-danger-sub">
          Permanently delete this widget and all related data.
        </p>
        <button
          type="button"
          className="dash-btn-danger-outline"
          onClick={() => setDeleteOpen(true)}
        >
          Delete widget
        </button>
      </div>

      <WidgetDeleteModal
        open={deleteOpen}
        widgetName={widget.name}
        deleting={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
