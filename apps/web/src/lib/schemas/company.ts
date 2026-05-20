import { z } from "zod";

export const companySchema = z.object({
  name: z.string().min(2).max(80),
  websiteUrl: z
    .string()
    .url()
    .or(z.literal(""))
    .optional(),
  logoUrl: z.string().url().or(z.literal("")).optional(),
});

export type CompanyInput = z.infer<typeof companySchema>;
