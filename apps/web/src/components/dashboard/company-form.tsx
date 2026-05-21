"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  companyFormSchema,
  toCompanyInput,
  type CompanyFormValues,
  type CompanyInput,
} from "@/lib/schemas/company";
import { Loader2 } from "@/lib/icons";

export function CompanyForm({
  defaultValues,
  submitLabel,
  onSubmit,
}: {
  defaultValues?: Partial<CompanyInput>;
  submitLabel: string;
  onSubmit: (values: CompanyInput) => Promise<void> | void;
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
        <label htmlFor="company-logo">Logo URL</label>
        <input
          id="company-logo"
          type="text"
          inputMode="url"
          placeholder="acme.com/logo.png"
          {...register("logoUrl")}
        />
        <span className="dash-field-hint">Optional — paste a hosted image URL.</span>
        {errors.logoUrl ? (
          <span className="dash-field-error">{errors.logoUrl.message}</span>
        ) : null}
      </div>
      <button type="submit" className="dash-btn-primary" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 size={16} className="dash-spin" /> : null}
        {submitLabel}
      </button>
    </form>
  );
}
