"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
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
      className="dash-form"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(toCompanyInput(values));
      })}
    >
      <div className="dash-field">
        <label htmlFor="company-name">Company name</label>
        <input
          id="company-name"
          placeholder="Acme Inc."
          {...register("name")}
        />
        {errors.name ? (
          <span className="dash-field-error">{errors.name.message}</span>
        ) : null}
      </div>
      <div className="dash-field">
        <label htmlFor="company-website">Website URL</label>
        <input
          id="company-website"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="acme.com"
          {...register("websiteUrl")}
        />
        {errors.websiteUrl ? (
          <span className="dash-field-error">{errors.websiteUrl.message}</span>
        ) : null}
      </div>
      <div className="dash-field">
        <span className="dash-field-label-block">Company logo</span>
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
        <span className="dash-field-hint">Optional — JPEG, PNG, or WebP up to 2 MB.</span>
      </div>
      <button type="submit" className="dash-btn-primary" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 size={16} className="dash-spin" /> : null}
        {submitLabel}
      </button>
    </form>
  );
}
