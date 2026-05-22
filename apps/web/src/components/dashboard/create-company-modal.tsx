"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!required && !next) onClose?.();
      }}
    >
      <DialogContent
        className="sm:max-w-md"
        showCloseButton={!required}
      >
        <DialogHeader>
          <DialogTitle>Create your company</DialogTitle>
          <DialogDescription>
            Add a workspace to manage widgets and conversations.
          </DialogDescription>
        </DialogHeader>
        <CompanyForm
          submitLabel={submitting ? "Creating…" : "Create company"}
          onSubmit={handleCreate}
          logoPending
        />
      </DialogContent>
    </Dialog>
  );
}
