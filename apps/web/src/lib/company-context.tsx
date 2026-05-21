"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { CompanyInput } from "@/lib/schemas/company";
import type { Company } from "@/types";

type CompanyContextValue = {
  companies: Company[];
  selectedCompany: Company | null;
  isLoading: boolean;
  needsCompany: boolean;
  selectCompany: (id: string) => Promise<void>;
  createCompany: (values: CompanyInput) => Promise<Company>;
};

const CompanyContext = createContext<CompanyContextValue | null>(null);

export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const companiesQuery = useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => (await api.get<Company[]>("/v1/companies")).data,
  });

  const companies = companiesQuery.data ?? [];
  const isLoading = companiesQuery.isLoading;

  const selectedCompany = useMemo(
    () => companies.find((c) => c.isSelected) ?? null,
    [companies],
  );

  const selectCompany = useCallback(
    async (id: string) => {
      await api.post(`/v1/companies/${id}/select`);
      await queryClient.invalidateQueries({ queryKey: ["companies"] });
      await queryClient.invalidateQueries({ queryKey: ["company-current"] });
      await queryClient.invalidateQueries({ queryKey: ["widgets"] });
    },
    [queryClient],
  );

  const createCompany = useCallback(
    async (values: CompanyInput) => {
      const payload = {
        name: values.name,
        websiteUrl: values.websiteUrl?.trim() || undefined,
        logoUrl: values.logoUrl?.trim() || undefined,
      };
      const { data } = await api.post<Company>("/v1/companies", payload);
      await queryClient.invalidateQueries({ queryKey: ["companies"] });
      await queryClient.invalidateQueries({ queryKey: ["company-current"] });
      await queryClient.invalidateQueries({ queryKey: ["widgets"] });
      return data;
    },
    [queryClient],
  );

  const value = useMemo<CompanyContextValue>(
    () => ({
      companies,
      selectedCompany,
      isLoading,
      needsCompany: !isLoading && companies.length === 0,
      selectCompany,
      createCompany,
    }),
    [
      companies,
      selectedCompany,
      isLoading,
      selectCompany,
      createCompany,
    ],
  );

  return (
    <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>
  );
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) {
    throw new Error("useCompany must be used within CompanyProvider");
  }
  return ctx;
}
