"use client";

import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import { Trash2 } from "@/lib/icons";
import type { CompanyInput } from "@/lib/schemas/company";
import type { Company } from "@/types";
import { CompanyForm } from "../../components/company-form";

export default function CompanySettingsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: company, isLoading } = useQuery<Company>({
    queryKey: ["companies", companyId],
    queryFn: async () =>
      (await api.get<Company>(`/v1/companies/${companyId}`)).data,
  });

  async function handleUpdate(values: CompanyInput) {
    try {
      const payload = {
        name: values.name,
        websiteUrl: values.websiteUrl?.trim() || undefined,
        logoUrl: values.logoUrl?.trim() || undefined,
      };
      const { data } = await api.patch<Company>(
        `/v1/companies/${companyId}`,
        payload,
      );
      queryClient.setQueryData(["companies", companyId], data);
      await queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Company updated");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save changes";
      toast.error(message);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        title="Settings"
        description="Edit branding details and slug."
      />

      <Card className="p-6">
        {isLoading || !company ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <>
            <div className="mb-4">
              <Label>Slug</Label>
              <Input
                readOnly
                value={`/${company.slug}`}
                className="bg-muted/40 font-mono"
              />
              <p className="text-muted-foreground mt-1 text-xs">
                The slug is generated from your company name.
              </p>
            </div>
            <CompanyForm
              defaultValues={{
                name: company.name,
                websiteUrl: company.websiteUrl ?? "",
                logoUrl: company.logoUrl ?? "",
              }}
              submitLabel="Save changes"
              onSubmit={handleUpdate}
            />
          </>
        )}
      </Card>

      {company ? (
        <Card className="border-destructive/40 bg-destructive/5 p-6">
          <h2 className="text-destructive text-base font-semibold">
            Danger zone
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Deleting a company permanently removes its widgets, conversations,
            and messages.
          </p>
          <div className="mt-4">
            <DeleteCompanyDialog
              company={company}
              onDeleted={async () => {
                await queryClient.invalidateQueries({
                  queryKey: ["companies"],
                });
                router.push("/companies");
              }}
            />
          </div>
        </Card>
      ) : null}
    </div>
  );
}

function DeleteCompanyDialog({
  company,
  onDeleted,
}: {
  company: Company;
  onDeleted: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const ok = text === company.name;

  async function handleDelete() {
    if (!ok) return;
    setSubmitting(true);
    try {
      await api.delete(`/v1/companies/${company.id}`);
      toast.success("Company deleted");
      setOpen(false);
      await onDeleted();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not delete";
      toast.error(message);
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
            Delete company
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete {company.name}?</DialogTitle>
          <DialogDescription>
            This cannot be undone. Type{" "}
            <span className="text-foreground font-mono">{company.name}</span> to
            confirm.
          </DialogDescription>
        </DialogHeader>
        <Input value={text} onChange={(e) => setText(e.target.value)} />
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button
            variant="destructive"
            disabled={!ok || submitting}
            onClick={handleDelete}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
