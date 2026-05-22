"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Route } from "next";
import { Loader2 } from "@/lib/icons";
import { useCompany } from "@/lib/company-context";

function targetPath(segments: string[] | undefined): Route {
  if (!segments?.length) return "/dashboard";

  const [companyId, ...rest] = segments;
  if (rest.length === 0 || (rest.length === 1 && rest[0] === "new")) {
    return "/dashboard";
  }
  if (rest[0] === "settings") {
    return "/dashboard/settings" as Route;
  }
  if (rest[0] === "widgets") {
    const widgetRest = rest.slice(1);
    if (widgetRest.length === 0) return "/dashboard";
    return `/dashboard/widgets/${widgetRest.join("/")}` as Route;
  }

  return "/dashboard";
}

export default function LegacyCompaniesRedirect() {
  const router = useRouter();
  const params = useParams();
  const { selectCompany, isLoading } = useCompany();
  const segments = params.path as string[] | undefined;

  useEffect(() => {
    if (isLoading) return;

    const companyId = segments?.[0];
    if (companyId && companyId !== "new") {
      void selectCompany(companyId);
    }

    router.replace(targetPath(segments));
  }, [isLoading, segments, selectCompany, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2
        size={32}
        className="animate-spin text-muted-foreground"
        aria-label="Loading"
      />
    </div>
  );
}
