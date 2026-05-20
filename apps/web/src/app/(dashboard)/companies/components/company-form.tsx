"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "@/lib/icons";
import { companySchema, type CompanyInput } from "@/lib/schemas/company";

export function CompanyForm({
  defaultValues,
  submitLabel,
  onSubmit,
}: {
  defaultValues?: Partial<CompanyInput>;
  submitLabel: string;
  onSubmit: (values: CompanyInput) => Promise<void> | void;
}) {
  const form = useForm<CompanyInput>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      websiteUrl: defaultValues?.websiteUrl ?? "",
      logoUrl: defaultValues?.logoUrl ?? "",
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <div className="space-y-1.5">
        <Label htmlFor="name">Company name</Label>
        <Input id="name" placeholder="Acme Inc." {...register("name")} />
        {errors.name ? (
          <p className="text-destructive text-xs">{errors.name.message}</p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="websiteUrl">Website URL</Label>
        <Input
          id="websiteUrl"
          placeholder="https://acme.com"
          type="url"
          {...register("websiteUrl")}
        />
        {errors.websiteUrl ? (
          <p className="text-destructive text-xs">{errors.websiteUrl.message}</p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="logoUrl">Logo URL</Label>
        <Input
          id="logoUrl"
          placeholder="https://acme.com/logo.png"
          type="url"
          {...register("logoUrl")}
        />
        <p className="text-muted-foreground text-xs">
          File uploads ship in a later release — for now paste a hosted URL.
        </p>
        {errors.logoUrl ? (
          <p className="text-destructive text-xs">{errors.logoUrl.message}</p>
        ) : null}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  );
}
