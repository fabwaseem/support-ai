"use client";

import { Bot, Send } from "@/lib/icons";

export type WidgetPreviewProps = {
  brandColor: string;
  position: "bottom-right" | "bottom-left";
  welcomeMessage: string;
  placeholder?: string;
  botName?: string;
  botAvatarUrl?: string | null;
};

export function WidgetPreview({
  brandColor,
  position,
  welcomeMessage,
  placeholder = "Type your message...",
  botName = "Assistant",
  botAvatarUrl,
}: WidgetPreviewProps) {
  const align = position === "bottom-left" ? "left-4" : "right-4";
  return (
    <div className="border-border/60 bg-muted/40 relative h-[440px] w-full overflow-hidden rounded-xl border">
      <div className="text-muted-foreground absolute top-3 left-3 text-xs">
        Preview · {position}
      </div>
      <div className={`absolute bottom-4 flex flex-col items-end gap-3 ${align}`}>
        <div className="border-border bg-popover w-72 rounded-2xl border shadow-xl">
          <div
            className="rounded-t-2xl px-4 py-3 text-sm font-medium text-white"
            style={{ backgroundColor: brandColor }}
          >
            <div className="flex items-center gap-2">
              {botAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={botAvatarUrl}
                  alt=""
                  className="size-6 rounded-full object-cover"
                />
              ) : (
                <div className="bg-white/20 flex size-6 items-center justify-center rounded-full">
                  <Bot className="size-3.5" />
                </div>
              )}
              <span>{botName}</span>
            </div>
          </div>
          <div className="space-y-2 p-3">
            <div className="bg-muted text-foreground inline-block max-w-full rounded-2xl rounded-bl-md px-3 py-2 text-sm">
              {welcomeMessage}
            </div>
          </div>
          <div className="border-border/60 flex items-center gap-2 border-t p-2">
            <div className="bg-muted text-muted-foreground flex-1 truncate rounded-full px-3 py-1.5 text-xs">
              {placeholder}
            </div>
            <button
              type="button"
              aria-label="Send"
              className="text-primary-foreground flex size-7 items-center justify-center rounded-full"
              style={{ backgroundColor: brandColor }}
            >
              <Send className="size-3.5" />
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label="Open chat"
          className="flex size-14 items-center justify-center rounded-full text-white shadow-xl"
          style={{ backgroundColor: brandColor }}
        >
          <Bot className="size-6" />
        </button>
      </div>
    </div>
  );
}
