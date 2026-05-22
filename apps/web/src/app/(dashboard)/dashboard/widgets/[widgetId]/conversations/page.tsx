"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  WidgetEmpty,
  WidgetSection,
  WidgetSkeleton,
} from "@/components/dashboard/widgets/widget-ui";
import { api } from "@/lib/api";
import { MessagesSquare } from "@/lib/icons";
import { Badge } from "@/components/ui/badge";
import type { ConversationsList } from "@/types";

export default function ConversationsPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);

  const { data, isLoading } = useQuery<ConversationsList>({
    queryKey: ["conversations", widgetId],
    queryFn: async () =>
      (
        await api.get<ConversationsList>(
          `/v1/widgets/${widgetId}/conversations`,
          { params: { limit: 50, offset: 0 } },
        )
      ).data,
  });

  if (isLoading || !data) {
    return <WidgetSkeleton className="h-80" />;
  }

  if (data.items.length === 0) {
    return (
      <WidgetEmpty
        icon={<MessagesSquare size={32} strokeWidth={1.5} />}
        title="No conversations yet"
        description="When visitors chat with your widget, transcripts will appear here."
      />
    );
  }

  return (
    <WidgetSection
      title="All conversations"
      description={`${data.total} total · showing ${data.items.length}`}
      flush
    >
      <ul className="divide-y">
        {data.items.map((conversation) => {
          const href =
            `/dashboard/widgets/${widgetId}/conversations/${conversation.id}` as Route;
          const last = conversation.lastMessage;
          return (
            <li key={conversation.id}>
              <Link
                href={href}
                className="hover:bg-muted/40 flex flex-col gap-2 px-4 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-muted-foreground truncate text-xs font-medium">
                    {conversation.origin ?? "Direct / unknown"}
                  </div>
                  <p className="mt-1 truncate text-sm">
                    {last
                      ? `${last.role === "assistant" ? "Assistant" : "Visitor"}: ${last.content}`
                      : "New conversation"}
                  </p>
                </div>
                <div className="text-muted-foreground flex shrink-0 items-center gap-3 text-xs">
                  <Badge variant="secondary">
                    {conversation.messageCount} messages
                  </Badge>
                  <span>
                    {formatDistanceToNow(new Date(conversation.updatedAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </WidgetSection>
  );
}
