"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import { MessagesSquare } from "@/lib/icons";
import type { ConversationsList } from "@/types";

export default function ConversationsPage({
  params,
}: {
  params: Promise<{ companyId: string; widgetId: string }>;
}) {
  const { companyId, widgetId } = use(params);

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
    return (
      <>
        <PageHeader title="Conversations" />
        <Skeleton className="h-64 w-full" />
      </>
    );
  }

  if (data.items.length === 0) {
    return (
      <>
        <PageHeader title="Conversations" />
        <EmptyState
          icon={MessagesSquare}
          title="No conversations yet"
          description="When end-customers chat with your widget, transcripts will show up here."
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Conversations"
        description={`${data.total} total`}
      />
      <Card className="divide-border divide-y p-0">
        {data.items.map((conversation) => {
          const href =
            `/companies/${companyId}/widgets/${widgetId}/conversations/${conversation.id}` as Route;
          const last = conversation.lastMessage;
          return (
            <Link
              key={conversation.id}
              href={href}
              className="hover:bg-muted/40 block px-5 py-4 transition"
            >
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-foreground text-sm font-medium">
                      {conversation.origin ?? "Unknown origin"}
                    </div>
                    <div className="text-muted-foreground text-xs">
                      · {conversation.messageCount} messages
                    </div>
                  </div>
                  <p className="text-muted-foreground mt-1 line-clamp-1 text-sm">
                    {last
                      ? `${last.role === "assistant" ? "Bot" : "User"}: ${last.content}`
                      : "No messages yet"}
                  </p>
                </div>
                <div className="text-muted-foreground text-xs whitespace-nowrap">
                  {formatDistanceToNow(new Date(conversation.updatedAt), {
                    addSuffix: true,
                  })}
                </div>
              </div>
            </Link>
          );
        })}
      </Card>
    </>
  );
}
