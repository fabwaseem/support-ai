"use client";

import { Loader2 } from "@/lib/icons";
import { useCompany } from "@/lib/company-context";
import { CreateCompanyModal } from "./create-company-modal";

export function CompanyGate({ children }: { children: React.ReactNode }) {
  const { needsCompany, isLoading } = useCompany();

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <Loader2
          size={32}
          className="animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (needsCompany) {
    return <CreateCompanyModal open required />;
  }

  return <>{children}</>;
}
