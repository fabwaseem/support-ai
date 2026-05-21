import { Bot, Send } from "@/lib/icons";

export function MarketingWidgetPreview() {
  return (
    <div className="border-border/60 bg-card relative w-full overflow-hidden rounded-2xl border p-6 shadow-xl">
      <div className="text-muted-foreground mb-4 flex items-center gap-2 text-xs">
        <span className="bg-success size-2 rounded-full" /> Online · usually
        replies in seconds
      </div>
      <div className="space-y-3">
        <div className="flex items-end gap-2">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-full">
            <Bot className="size-4" />
          </div>
          <div className="bg-muted text-foreground max-w-[80%] rounded-2xl rounded-bl-md px-4 py-2 text-sm">
            Hi 👋 Looking for something specific? I can help you buy or get support.
          </div>
        </div>
        <div className="flex justify-end">
          <div className="bg-primary text-primary-foreground max-w-[80%] rounded-2xl rounded-br-md px-4 py-2 text-sm">
            Do you have this in size M, and when does it ship?
          </div>
        </div>
        <div className="flex items-end gap-2">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-full">
            <Bot className="size-4" />
          </div>
          <div className="bg-muted text-foreground max-w-[80%] rounded-2xl rounded-bl-md px-4 py-2 text-sm">
            Size M is in stock. Standard shipping is 3–5 business days; express
            is 1–2. Free shipping over $50—want me to add it to your cart?
          </div>
        </div>
      </div>
      <div className="border-border/60 mt-4 flex items-center gap-2 rounded-full border p-1 pl-4">
        <span className="text-muted-foreground text-sm">Type your message…</span>
        <button
          type="button"
          aria-label="Send"
          className="bg-primary text-primary-foreground ml-auto flex size-9 items-center justify-center rounded-full"
        >
          <Send className="size-4" />
        </button>
      </div>
    </div>
  );
}
