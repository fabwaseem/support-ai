"use client";

import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import type { CompanyInput } from "@/lib/schemas/company";
import type { Company } from "@/types";
import { CompanyForm } from "../components/company-form";

export default function NewCompanyPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleCreate(values: CompanyInput) {
    try {
      const payload = {
        name: values.name,
        websiteUrl: values.websiteUrl?.trim() || undefined,
        logoUrl: values.logoUrl?.trim() || undefined,
      };
      const { data } = await api.post<Company>("/v1/companies", payload);
      await queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Company created");
      router.push(`/companies/${data.id}` as Route);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not create company";
      toast.error(message);
    }
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        title="Create your first company"
        description="A company groups widgets, branding, and conversations."
      />
      <Card className="p-6">
        <CompanyForm submitLabel="Create company" onSubmit={handleCreate} />
      </Card>
    </div>
  );
}
