"use client";

import type { Route } from "next";
import { use, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Copy } from "@/lib/icons";
import { WidgetDeleteModal } from "@/components/dashboard/widgets/widget-delete-modal";
import {
  WidgetKv,
  WidgetKvGrid,
  WidgetSection,
} from "@/components/dashboard/widgets/widget-ui";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className="space-y-6">
      <WidgetSection title="Configuration" description="Technical details">
        <WidgetKvGrid>
          <WidgetKv label="Public key">
            <div className="flex items-center gap-2">
              <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                {widget.publicKey}
              </code>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Copy public key"
                onClick={() => void copyKey()}
              >
                <Copy className="size-4" />
              </Button>
            </div>
          </WidgetKv>
          <WidgetKv label="AI model">
            <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
              {widget.model}
            </code>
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

      <Card className="border-destructive/40 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-destructive text-base">Danger zone</CardTitle>
          <CardDescription>
            Permanently delete this widget and all related data.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            Delete widget
          </Button>
        </CardContent>
      </Card>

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
