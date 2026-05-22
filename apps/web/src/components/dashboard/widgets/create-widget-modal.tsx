"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { WidgetCreateInput } from "@/lib/schemas/widget";
import type { Widget } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WidgetCreateForm } from "./widget-create-form";

export function CreateWidgetModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(values: WidgetCreateInput) {
    setSubmitting(true);
    try {
      const { data } = await api.post<Widget>("/v1/widgets", values);
      await queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast.success("Widget created");
      onClose();
      router.push(`/dashboard/widgets/${data.id}/customize` as Route);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not create widget";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create widget</DialogTitle>
          <DialogDescription>
            Name it, pick a color, then fine-tune appearance and AI on the next
            screen.
          </DialogDescription>
        </DialogHeader>
        <WidgetCreateForm
          submitLabel={submitting ? "Creating…" : "Create widget"}
          onSubmit={handleCreate}
        />
      </DialogContent>
    </Dialog>
  );
}
