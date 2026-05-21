"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { X } from "@/lib/icons";
import { api } from "@/lib/api";
import type { WidgetCreateInput } from "@/lib/schemas/widget";
import type { Widget } from "@/types";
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

  if (!open || typeof document === "undefined") return null;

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

  return createPortal(
    <div className="dash-modal-root">
      <div className="dash-modal-backdrop" onClick={onClose} aria-hidden />
      <div
        className="dash-modal dash-modal-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-widget-title"
      >
        <div className="dash-modal-header">
          <div>
            <h2 id="create-widget-title">Create widget</h2>
            <p>Set up your chat widget — customize everything after.</p>
          </div>
          <button
            type="button"
            className="dash-icon-btn"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <WidgetCreateForm
          submitLabel={submitting ? "Creating…" : "Create widget"}
          onSubmit={handleCreate}
        />
      </div>
    </div>,
    document.body,
  );
}
