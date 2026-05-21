"use client";

import { useCompany } from "@/lib/company-context";
import { CreateCompanyModal } from "./create-company-modal";

export function CompanyGate({ children }: { children: React.ReactNode }) {
  const { needsCompany, isLoading } = useCompany();

  if (isLoading) {
    return (
      <div className="dash-loading-screen">
        <div className="dash-loading-spinner" />
      </div>
    );
  }

  if (needsCompany) {
    return <CreateCompanyModal open required />;
  }

  return <>{children}</>;
}
