"use client";

import Link from "next/link";
import type { Route } from "next";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { WidgetSection } from "@/components/dashboard/widgets/widget-ui";
import { api } from "@/lib/api";
import { ChevronLeft } from "@/lib/icons";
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
    return <div className="wks-skel" style={{ height: 400 }} />;
  }

  return (
    <div className="wks-page">
      <Link href={listHref} className="wks-back">
        <ChevronLeft size={16} />
        All conversations
      </Link>

      <WidgetSection
        title="Transcript"
        description={`Session ${data.sessionId.slice(0, 8)}… · ${data.messages.length} messages`}
      >
        <div className="wks-transcript">
          {data.messages.map((message) => {
            if (message.role === "system") return null;
            const isUser = message.role === "user";
            return (
              <div
                key={message.id}
                className={`wks-msg ${isUser ? "wks-msg--user" : "wks-msg--bot"}`}
              >
                <div className="wks-msg-bubble">
                  {message.content &&
                  !message.content.startsWith("[Shared") ? (
                    <div style={{ whiteSpace: "pre-wrap" }}>{message.content}</div>
                  ) : null}
                  {message.attachments?.map((file) =>
                    file.kind === "image" ? (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: "block", marginTop: 8 }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={file.url}
                          alt={file.fileName}
                          style={{
                            maxHeight: 200,
                            maxWidth: "100%",
                            borderRadius: 8,
                          }}
                        />
                      </a>
                    ) : (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "block",
                          marginTop: 8,
                          fontSize: 12,
                          textDecoration: "underline",
                        }}
                      >
                        {file.fileName}
                      </a>
                    ),
                  )}
                  <div className="wks-msg-time">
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
