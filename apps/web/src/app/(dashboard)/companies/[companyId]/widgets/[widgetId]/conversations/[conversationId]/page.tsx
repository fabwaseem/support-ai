"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import { ChevronLeft } from "@/lib/icons";
import type { ConversationDetail } from "@/types";

export default function ConversationDetailPage({
  params,
}: {
  params: Promise<{
    companyId: string;
    widgetId: string;
    conversationId: string;
  }>;
}) {
  const { companyId, widgetId, conversationId } = use(params);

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
    `/companies/${companyId}/widgets/${widgetId}/conversations` as Route;

  if (isLoading || !data) {
    return (
      <>
        <PageHeader title="Conversation" />
        <Skeleton className="h-64 w-full" />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Conversation"
        description={`Session ${data.sessionId.slice(0, 8)}… · ${data.messages.length} messages`}
        actions={
          <Button variant="outline" render={<Link href={listHref} />}>
            <ChevronLeft className="mr-2 size-4" />
            All conversations
          </Button>
        }
      />
      <Card className="p-6">
        <div className="space-y-4">
          {data.messages.map((message) => {
            const isUser = message.role === "user";
            return (
              <div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                    isUser
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  }`}
                >
                  {message.content &&
                  !message.content.startsWith("[Shared") ? (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  ) : null}
                  {message.attachments && message.attachments.length > 0 ? (
                    <div className="mt-2 space-y-2">
                      {message.attachments.map((file) =>
                        file.kind === "image" ? (
                          <a
                            key={file.id}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={file.url}
                              alt={file.fileName}
                              className="max-h-48 max-w-full rounded-lg object-cover"
                            />
                          </a>
                        ) : (
                          <a
                            key={file.id}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-background/20 hover:bg-background/30 block rounded-md px-2 py-1 text-xs underline"
                          >
                            {file.fileName}
                          </a>
                        ),
                      )}
                    </div>
                  ) : null}
                  <div className="text-muted-foreground/80 mt-1 text-[10px]">
                    {format(new Date(message.createdAt), "PPp")}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}
