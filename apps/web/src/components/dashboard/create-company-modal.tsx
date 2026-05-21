"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { X } from "@/lib/icons";
import { useCompany } from "@/lib/company-context";
import { CompanyForm } from "./company-form";

export function CreateCompanyModal({
  open,
  onClose,
  required = false,
}: {
  open: boolean;
  onClose?: () => void;
  required?: boolean;
}) {
  const { createCompany } = useCompany();
  const [submitting, setSubmitting] = useState(false);

  if (!open || typeof document === "undefined") return null;

  async function handleCreate(values: Parameters<typeof createCompany>[0]) {
    setSubmitting(true);
    try {
      await createCompany(values);
      toast.success("Company created");
      onClose?.();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not create company";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return createPortal(
    <div className="dash-modal-root">
      <div
        className="dash-modal-backdrop"
        onClick={required ? undefined : onClose}
        aria-hidden
      />
      <div className="dash-modal" role="dialog" aria-modal="true">
        <div className="dash-modal-header">
          <div>
            <h2>Create your company</h2>
            <p>Add a workspace to manage widgets and conversations.</p>
          </div>
          {!required ? (
            <button
              type="button"
              className="dash-icon-btn"
              aria-label="Close"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          ) : null}
        </div>
        <CompanyForm
          submitLabel={submitting ? "Creating…" : "Create company"}
          onSubmit={handleCreate}
          logoPending
        />
      </div>
    </div>,
    document.body,
  );
}
