"use client";

import { use } from "react";
import { WidgetAnalytics } from "@/components/dashboard/analytics/widget-analytics";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Widget } from "@/types";

export default function WidgetAnalyticsPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);

  const { data: widget } = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  if (!widget) return null;

  return (
    <WidgetAnalytics
      widgetId={widgetId}
      widgetName={widget.name}
      widgetIsActive={widget.isActive}
    />
  );
}
