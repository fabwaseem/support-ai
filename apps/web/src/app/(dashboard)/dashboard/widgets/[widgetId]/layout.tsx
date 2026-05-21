"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { WidgetSubnav } from "@/components/dashboard/widgets/widget-subnav";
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
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="-mt-1 flex flex-col gap-6">
      <WidgetSubnav
        widgetId={widgetId}
        widgetName={widget.name}
        isActive={widget.isActive}
      />
      <div>{children}</div>
    </div>
  );
}
