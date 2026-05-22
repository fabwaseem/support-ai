"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  companyFormSchema,
  toCompanyInput,
  type CompanyFormValues,
  type CompanyInput,
} from "@/lib/schemas/company";
import { Loader2 } from "@/lib/icons";
import { LogoUploader } from "./logo-uploader";

export function CompanyForm({
  defaultValues,
  submitLabel,
  onSubmit,
  logoCompanyId,
  logoPending,
}: {
  defaultValues?: Partial<CompanyInput>;
  submitLabel: string;
  onSubmit: (values: CompanyInput) => Promise<void> | void;
  logoCompanyId?: string;
  logoPending?: boolean;
}) {
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      websiteUrl: defaultValues?.websiteUrl ?? "",
      logoUrl: defaultValues?.logoUrl ?? "",
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(toCompanyInput(values));
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="company-name">Company name</Label>
        <Input
          id="company-name"
          placeholder="Acme Inc."
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name ? (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-website">Website URL</Label>
        <Input
          id="company-website"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="acme.com"
          aria-invalid={!!errors.websiteUrl}
          {...register("websiteUrl")}
        />
        {errors.websiteUrl ? (
          <p className="text-sm text-destructive">
            {errors.websiteUrl.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label>Company logo</Label>
        <Controller
          control={control}
          name="logoUrl"
          render={({ field }) => (
            <LogoUploader
              value={field.value}
              onChange={field.onChange}
              companyId={logoCompanyId}
              pending={logoPending}
              disabled={isSubmitting}
            />
          )}
        />
        <p className="text-xs text-muted-foreground">
          Optional — JPEG, PNG, or WebP up to 2 MB.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  );
}
