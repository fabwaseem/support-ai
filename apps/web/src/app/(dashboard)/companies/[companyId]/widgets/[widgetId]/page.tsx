"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/dashboard/page-header";
import { WidgetPreview } from "@/components/widgets/widget-preview";
import { api } from "@/lib/api";
import { Code, MessagesSquare, Palette, Trash2 } from "@/lib/icons";
import type { Widget } from "@/types";

export default function WidgetOverviewPage({
  params,
}: {
  params: Promise<{ companyId: string; widgetId: string }>;
}) {
  const { companyId, widgetId } = use(params);
  const queryClient = useQueryClient();
  const router = useRouter();

  const widgetQuery = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  const updateStatus = useMutation({
    mutationFn: async (next: boolean) => {
      const { data } = await api.patch<Widget>(`/v1/widgets/${widgetId}`, {
        isActive: next,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["widget", widgetId], data);
      queryClient.invalidateQueries({ queryKey: ["widgets", companyId] });
      toast.success(data.isActive ? "Widget activated" : "Widget paused");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not update");
    },
  });

  if (widgetQuery.isLoading || !widgetQuery.data) {
    return (
      <>
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-72 w-full" />
      </>
    );
  }

  const widget = widgetQuery.data;

  return (
    <>
      <PageHeader
        title={widget.name}
        description={`Public key: ${widget.publicKey}`}
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch
                id="widget-active"
                checked={widget.isActive}
                onCheckedChange={(checked) => updateStatus.mutate(checked)}
                disabled={updateStatus.isPending}
              />
              <label htmlFor="widget-active" className="text-muted-foreground text-sm">
                {widget.isActive ? "Active" : "Paused"}
              </label>
            </div>
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant="outline"
          render={
            <Link
              href={
                `/companies/${companyId}/widgets/${widgetId}/customize` as Route
              }
            />
          }
        >
          <Palette className="mr-2 size-4" />
          Customize
        </Button>
        <Button
          variant="outline"
          render={
            <Link
              href={
                `/companies/${companyId}/widgets/${widgetId}/install` as Route
              }
            />
          }
        >
          <Code className="mr-2 size-4" />
          Install
        </Button>
        <Button
          variant="outline"
          render={
            <Link
              href={
                `/companies/${companyId}/widgets/${widgetId}/conversations` as Route
              }
            />
          }
        >
          <MessagesSquare className="mr-2 size-4" />
          Conversations
        </Button>

        <DeleteWidgetDialog
          widget={widget}
          onDeleted={async () => {
            await queryClient.invalidateQueries({
              queryKey: ["widgets", companyId],
            });
            router.push(`/companies/${companyId}` as Route);
          }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="space-y-3 p-6">
          <div>
            <div className="text-muted-foreground text-xs uppercase tracking-wide">
              Model
            </div>
            <div className="text-foreground font-mono text-sm">
              {widget.model}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs uppercase tracking-wide">
              Temperature / Max tokens
            </div>
            <div className="text-foreground text-sm">
              {widget.temperature} · {widget.maxTokens}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs uppercase tracking-wide">
              Allowed origins
            </div>
            <div className="text-foreground text-sm">
              {widget.allowedOrigins.length === 0
                ? "Any (unrestricted)"
                : widget.allowedOrigins.join(", ")}
            </div>
          </div>
        </Card>

        <WidgetPreview
          brandColor={widget.brandColor}
          position={widget.position}
          welcomeMessage={widget.welcomeMessage}
          placeholder={widget.placeholder}
          botName={widget.botName}
          botAvatarUrl={widget.botAvatarUrl}
        />
      </div>
    </>
  );
}

function DeleteWidgetDialog({
  widget,
  onDeleted,
}: {
  widget: Widget;
  onDeleted: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleDelete() {
    setSubmitting(true);
    try {
      await api.delete(`/v1/widgets/${widget.id}`);
      toast.success("Widget deleted");
      setOpen(false);
      await onDeleted();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="destructive">
            <Trash2 className="mr-2 size-4" />
            Delete
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete this widget?</DialogTitle>
          <DialogDescription>
            All conversations and messages will be removed. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={submitting}
          >
            Delete widget
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
