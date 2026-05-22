"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { WidgetSubnav } from "@/components/dashboard/widgets/widget-subnav";
import { WidgetLoading } from "@/components/dashboard/widgets/widget-ui";
import { api } from "@/lib/api";
import type { Widget } from "@/types";

export default function WidgetLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);

  const { data: widget, isLoading } = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  if (isLoading || !widget) {
    return <WidgetLoading />;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <WidgetSubnav
        widgetId={widgetId}
        widgetName={widget.name}
        brandColor={widget.brandColor}
        isActive={widget.isActive}
      />
      <div className="pt-6">{children}</div>
    </div>
  );
}
