"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "@/lib/icons";
import { api } from "@/lib/api";
import { useCompany } from "@/lib/company-context";
import {
  AnalyticsView,
  ANALYTICS_PERIODS,
  type AnalyticsPeriod,
} from "./analytics-view";
import type { AnalyticsOverview } from "@/types/analytics";

export function DashboardAnalytics() {
  const { isLoading: companyLoading, needsCompany, selectedCompany } =
    useCompany();
  const [days, setDays] = useState<AnalyticsPeriod>(30);

  const analyticsQuery = useQuery<AnalyticsOverview>({
    queryKey: ["analytics", "overview", days],
    queryFn: async () =>
      (await api.get<AnalyticsOverview>(`/v1/analytics/overview?days=${days}`))
        .data,
    enabled: !companyLoading && !needsCompany,
  });

  if (needsCompany) {
    return (
      <p style={{ fontSize: 14, color: "var(--dash-muted)", margin: 0 }}>
        Create a company to see analytics.
      </p>
    );
  }

  if (analyticsQuery.isLoading || companyLoading) {
    return (
      <div className="dash-analytics-loading">
        <Loader2 size={28} className="dash-analytics-spinner" />
        <span>Loading analytics…</span>
      </div>
    );
  }

  if (!analyticsQuery.data) {
    return (
      <p style={{ fontSize: 14, color: "var(--dash-muted)", margin: 0 }}>
        Could not load analytics.
      </p>
    );
  }

  return (
    <AnalyticsView
      data={analyticsQuery.data}
      days={days}
      onDaysChange={setDays}
      scope="company"
      intro={
        <p className="dash-analytics-intro">
          Analytics for{" "}
          <strong>{selectedCompany?.name ?? "your company"}</strong>
        </p>
      }
      recentFooterHref="/dashboard/widgets"
      recentFooterLabel="View widgets"
    />
  );
}

export { ANALYTICS_PERIODS };
