"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { WidgetAnalytics } from "@/components/dashboard/analytics/widget-analytics";
import { api } from "@/lib/api";
import type { Widget } from "@/types";

export default function WidgetAnalyticsPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);

  const { data: widget, isLoading } = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  if (isLoading || !widget) {
    return (
      <div className="dash-loading-screen">
        <div className="dash-loading-spinner" />
      </div>
    );
  }

  return (
    <WidgetAnalytics
      widgetId={widgetId}
      widgetName={widget.name}
      widgetIsActive={widget.isActive}
    />
  );
}
