"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { WidgetEmpty, WidgetSection } from "@/components/dashboard/widgets/widget-ui";
import { api } from "@/lib/api";
import { MessagesSquare } from "@/lib/icons";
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
    return <div className="wks-skel" style={{ height: 320 }} />;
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
      <ul className="wks-conv-list">
        {data.items.map((conversation) => {
          const href =
            `/dashboard/widgets/${widgetId}/conversations/${conversation.id}` as Route;
          const last = conversation.lastMessage;
          return (
            <li key={conversation.id} className="wks-conv-item">
              <Link href={href} className="wks-conv-link">
                <div className="wks-conv-main">
                  <div className="wks-conv-origin">
                    {conversation.origin ?? "Direct / unknown"}
                  </div>
                  <p className="wks-conv-preview">
                    {last
                      ? `${last.role === "assistant" ? "Assistant" : "Visitor"}: ${last.content}`
                      : "New conversation"}
                  </p>
                </div>
                <div className="wks-conv-meta">
                  <span className="wks-conv-count">
                    {conversation.messageCount} messages
                  </span>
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
