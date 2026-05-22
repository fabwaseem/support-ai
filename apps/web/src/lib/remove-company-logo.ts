import { api } from "@/lib/api";

export async function removeCompanyLogo(companyId?: string): Promise<void> {
  await api.delete("/v1/companies/logo", {
    data: companyId ? { companyId } : {},
  });
}
