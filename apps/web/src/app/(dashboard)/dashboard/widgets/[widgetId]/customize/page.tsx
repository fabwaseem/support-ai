"use client";

import { use } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { WidgetCustomizeEditor } from "@/components/dashboard/widgets/widget-customize-editor";
import { api } from "@/lib/api";
import type { Widget } from "@/types";

export default function CustomizeWidgetPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);
  const queryClient = useQueryClient();

  const { data: widget } = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  if (!widget) return null;

  return (
    <WidgetCustomizeEditor
      widget={widget}
      onSaved={(next) => {
        queryClient.setQueryData(["widget", widgetId], next);
        queryClient.invalidateQueries({ queryKey: ["widgets"] });
      }}
    />
  );
}
