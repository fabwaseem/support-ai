import { z } from "zod";
import { isFlexibleUrl, normalizeUrl } from "@/lib/validators/url";

export const companyFormSchema = z
  .object({
    name: z.string().min(2).max(80),
    websiteUrl: z.string(),
    logoUrl: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.websiteUrl.trim() && !isFlexibleUrl(values.websiteUrl)) {
      ctx.addIssue({
        code: "custom",
        path: ["websiteUrl"],
        message: "Enter a valid URL (e.g. acme.com)",
      });
    }
    if (values.logoUrl.trim() && !isFlexibleUrl(values.logoUrl)) {
      ctx.addIssue({
        code: "custom",
        path: ["logoUrl"],
        message: "Enter a valid URL (e.g. acme.com/logo.png)",
      });
    }
  });

export type CompanyFormValues = z.infer<typeof companyFormSchema>;

export type CompanyInput = {
  name: string;
  websiteUrl?: string;
  logoUrl?: string;
};

export function toCompanyInput(values: CompanyFormValues): CompanyInput {
  const website = values.websiteUrl.trim();
  const logo = values.logoUrl.trim();
  return {
    name: values.name,
    websiteUrl: website ? normalizeUrl(website) : undefined,
    logoUrl: logo ? normalizeUrl(logo) : undefined,
  };
}
