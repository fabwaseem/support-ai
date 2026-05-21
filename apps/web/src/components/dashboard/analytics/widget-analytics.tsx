"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "@/lib/icons";
import { api } from "@/lib/api";
import {
  AnalyticsView,
  type AnalyticsPeriod,
} from "./analytics-view";
import type { WidgetAnalyticsOverview } from "@/types/analytics";
import type { Route } from "next";

export function WidgetAnalytics({
  widgetId,
  widgetName,
  widgetIsActive,
}: {
  widgetId: string;
  widgetName: string;
  widgetIsActive: boolean;
}) {
  const [days, setDays] = useState<AnalyticsPeriod>(30);

  const analyticsQuery = useQuery<WidgetAnalyticsOverview>({
    queryKey: ["analytics", "widget", widgetId, days],
    queryFn: async () =>
      (
        await api.get<WidgetAnalyticsOverview>(
          `/v1/analytics/widgets/${widgetId}?days=${days}`,
        )
      ).data,
  });

  if (analyticsQuery.isLoading) {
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
      scope="widget"
      widgetId={widgetId}
      widgetIsActive={widgetIsActive}
      intro={
        <p className="dash-analytics-intro">
          Analytics for <strong>{widgetName}</strong>
        </p>
      }
      recentFooterHref={
        `/dashboard/widgets/${widgetId}/conversations` as Route
      }
      recentFooterLabel="All conversations"
    />
  );
}
