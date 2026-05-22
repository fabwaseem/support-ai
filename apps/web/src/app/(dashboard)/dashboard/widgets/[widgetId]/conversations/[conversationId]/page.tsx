"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  WidgetSection,
  WidgetSkeleton,
} from "@/components/dashboard/widgets/widget-ui";
import { api } from "@/lib/api";
import { ChevronLeft } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ConversationDetail } from "@/types";

export default function ConversationDetailPage({
  params,
}: {
  params: Promise<{
    widgetId: string;
    conversationId: string;
  }>;
}) {
  const { widgetId, conversationId } = use(params);

  const { data, isLoading } = useQuery<ConversationDetail>({
    queryKey: ["conversation", conversationId],
    queryFn: async () =>
      (
        await api.get<ConversationDetail>(
          `/v1/conversations/${conversationId}`,
        )
      ).data,
  });

  const listHref =
    `/dashboard/widgets/${widgetId}/conversations` as Route;

  if (isLoading || !data) {
    return <WidgetSkeleton className="h-[400px]" />;
  }

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 h-8"
        nativeButton={false}
        render={<Link href={listHref} className="gap-1" />}
      >
        <ChevronLeft className="size-4" />
        All conversations
      </Button>

      <WidgetSection
        title="Transcript"
        description={`Session ${data.sessionId.slice(0, 8)}… · ${data.messages.length} messages`}
      >
        <div className="space-y-4">
          {data.messages.map((message) => {
            if (message.role === "system") return null;
            const isUser = message.role === "user";
            return (
              <div
                key={message.id}
                className={cn("flex", isUser ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[min(85%,560px)] rounded-2xl px-4 py-3 text-sm",
                    isUser
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted rounded-bl-md",
                  )}
                >
                  {message.content &&
                  !message.content.startsWith("[Shared") ? (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  ) : null}
                  {message.attachments?.map((file) =>
                    file.kind === "image" ? (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 block"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={file.url}
                          alt={file.fileName}
                          className="max-h-[200px] max-w-full rounded-lg"
                        />
                      </a>
                    ) : (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 block text-xs underline"
                      >
                        {file.fileName}
                      </a>
                    ),
                  )}
                  <div
                    className={cn(
                      "mt-2 text-[11px] opacity-70",
                      isUser ? "text-primary-foreground" : "text-muted-foreground",
                    )}
                  >
                    {format(new Date(message.createdAt), "PPp")}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </WidgetSection>
    </div>
  );
}
