# 27 – Backend: Chat Module (Public Widget API)

## Goal

Expose the **public** endpoints called directly from the embedded widget on a customer's site. These are unauthenticated (no JWT) but heavily guarded.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/chat/widget/:publicKey` | none + Origin check | Returns the widget's public configuration (appearance, welcome msg) |
| POST | `/v1/chat/message` | none + Origin check | Send a customer message, get an AI reply |
| GET | `/v1/chat/session/:publicKey/:sessionId` | none + Origin check | Get past messages of an ongoing session (for restoring on reload) |

> The chat module is the **only** module exposed publicly. Every other module requires a JWT.

## Why `publicKey` and not `id`?

- `id` is internal. Never expose it cross-origin.
- `publicKey` can be rotated if leaked.
- Querying by `publicKey` is `O(1)` because it's a unique indexed column.

## Guards used

- `Public()` to skip the global JWT guard
- `WidgetOriginGuard` (from step 21) attaches the widget + checks `allowedOrigins`
- `WidgetThrottleGuard` (from step 21) limits requests per `publicKey`

## DTOs

```ts
// dto/chat-message.dto.ts
import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class ChatMessageDto {
  @IsString() @MinLength(1)
  widgetPublicKey!: string;

  @IsString() @MinLength(1)
  sessionId!: string;       // client-generated UUID, stored in widget's localStorage

  @IsString() @MinLength(1) @MaxLength(4000)
  message!: string;

  @IsOptional() @IsString() @MaxLength(2048)
  pageUrl?: string;          // optional context: where the chat happened
}
```

## Service

```ts
import { Injectable, ForbiddenException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { OpenAIService } from "../openai/openai.service";
import { ChatMessage } from "../openai/types";
import { ChatMessageDto } from "./dto/chat-message.dto";
import { createHash } from "crypto";

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ai: OpenAIService,
  ) {}

  async getWidgetConfig(publicKey: string) {
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: {
        id: true,
        publicKey: true,
        isActive: true,
        brandColor: true, position: true,
        welcomeMessage: true, placeholder: true,
        botName: true, botAvatarUrl: true,
        company: { select: { name: true } },
      },
    });
    if (!widget || !widget.isActive) {
      throw new NotFoundException({ code: "WIDGET_NOT_FOUND", message: "Widget not found or inactive" });
    }
    return {
      publicKey: widget.publicKey,
      brandColor: widget.brandColor,
      position: this.unmapPosition(widget.position),
      welcomeMessage: widget.welcomeMessage,
      placeholder: widget.placeholder,
      botName: widget.botName,
      botAvatarUrl: widget.botAvatarUrl,
      companyName: widget.company.name,
    };
  }

  async sendMessage(dto: ChatMessageDto, origin: string | null, userAgent: string | null) {
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey: dto.widgetPublicKey },
      include: { company: { select: { name: true } } },
    });
    if (!widget || !widget.isActive) {
      throw new ForbiddenException({ code: "WIDGET_INACTIVE", message: "Widget not found or inactive" });
    }

    if (widget.allowedOrigins.length > 0) {
      const host = origin ? this.hostFrom(origin) : null;
      if (!host || !widget.allowedOrigins.includes(host)) {
        throw new ForbiddenException({ code: "ORIGIN_NOT_ALLOWED", message: "Origin not allowed for this widget" });
      }
    }

    // Get-or-create conversation
    let conversation = await this.prisma.conversation.findUnique({
      where: { widgetId_sessionId: { widgetId: widget.id, sessionId: dto.sessionId } },
    });
    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          widgetId: widget.id,
          sessionId: dto.sessionId,
          origin: origin ?? null,
          userAgent: userAgent ?? null,
        },
      });
    }

    // Persist user message
    await this.prisma.message.create({
      data: { conversationId: conversation.id, role: "user", content: dto.message },
    });

    // Build message history (last 20 turns)
    const recent = await this.prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "asc" },
      take: 40,
    });

    const systemPrompt = widget.systemPrompt.replace("{{COMPANY_NAME}}", widget.company.name);

    const chatMessages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...recent.map((m) => ({ role: m.role as ChatMessage["role"], content: m.content })),
    ];

    const result = await this.ai.chat({
      model: this.toOpenAIModel(widget.model),
      messages: chatMessages,
      temperature: widget.temperature,
      maxTokens: widget.maxTokens,
      userId: this.hashSession(dto.sessionId),
    });

    // Persist assistant message
    const saved = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: result.content,
        tokensIn: result.usage.promptTokens,
        tokensOut: result.usage.completionTokens,
        model: result.model,
      },
    });

    return {
      conversationId: conversation.id,
      messageId: saved.id,
      role: "assistant" as const,
      content: result.content,
      createdAt: saved.createdAt,
    };
  }

  async getSession(publicKey: string, sessionId: string) {
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey }, select: { id: true, isActive: true },
    });
    if (!widget || !widget.isActive) throw new NotFoundException({ code: "WIDGET_NOT_FOUND", message: "Widget not found" });

    const conversation = await this.prisma.conversation.findUnique({
      where: { widgetId_sessionId: { widgetId: widget.id, sessionId } },
      include: { messages: { orderBy: { createdAt: "asc" }, select: { id: true, role: true, content: true, createdAt: true } } },
    });

    return {
      sessionId,
      messages: conversation?.messages ?? [],
    };
  }

  private toOpenAIModel(m: string) {
    if (m === "gpt_4o") return "gpt-4o";
    if (m === "gpt_3_5_turbo") return "gpt-3.5-turbo";
    return "gpt-4o-mini";
  }
  private unmapPosition(p: string) { return p === "bottom_left" ? "bottom-left" : "bottom-right"; }
  private hostFrom(url: string) { try { return new URL(url).hostname; } catch { return null; } }
  private hashSession(sessionId: string) { return createHash("sha256").update(sessionId).digest("hex").slice(0, 32); }
}
```

### Notes
- We keep the last **40 messages** as context (20 turns user↔bot). Tune later.
- We pass a **hashed** session ID as OpenAI's `user` parameter (their abuse-detection input). Avoids exposing raw session IDs.
- `findUnique` on the compound `widgetId_sessionId` works because of the `@@unique` we declared in the Prisma schema (step 16).

## Controller

```ts
import { Body, Controller, Get, Headers, Param, Post, UseGuards } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { ChatMessageDto } from "./dto/chat-message.dto";
import { Public } from "../../common/decorators/public.decorator";
import { WidgetThrottleGuard } from "../../common/guards/widget-throttle.guard";

@Controller({ path: "chat", version: "1" })
@Public() // skip JWT for the whole controller
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get("widget/:publicKey")
  getConfig(@Param("publicKey") publicKey: string) {
    return this.chat.getWidgetConfig(publicKey);
  }

  @Post("message")
  @UseGuards(WidgetThrottleGuard)
  sendMessage(
    @Body() dto: ChatMessageDto,
    @Headers("origin") origin: string | undefined,
    @Headers("user-agent") userAgent: string | undefined,
  ) {
    return this.chat.sendMessage(dto, origin ?? null, userAgent ?? null);
  }

  @Get("session/:publicKey/:sessionId")
  getSession(@Param("publicKey") publicKey: string, @Param("sessionId") sessionId: string) {
    return this.chat.getSession(publicKey, sessionId);
  }
}
```

## Module

```ts
import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";
import { PublicCorsMiddleware } from "../../common/middleware/public-cors.middleware";

@Module({
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(PublicCorsMiddleware).forRoutes(
      { path: "chat/*", method: RequestMethod.ALL },
    );
  }
}
```

This applies the open CORS middleware (from step 21) only to chat routes.

## Sample request

```http
POST /v1/chat/message HTTP/1.1
Host: api.support-ai.com
Origin: https://example.com
Content-Type: application/json

{
  "widgetPublicKey": "abc123...",
  "sessionId": "f8d6...",
  "message": "When does your store open?",
  "pageUrl": "https://example.com/contact"
}
```

Sample response:

```json
{
  "conversationId": "ckxyz...",
  "messageId": "ckabc...",
  "role": "assistant",
  "content": "We're open 9am–6pm Mon–Sat. Is there anything else I can help you with?",
  "createdAt": "2026-05-20T07:11:30.123Z"
}
```

## Acceptance criteria

- [ ] `GET /v1/chat/widget/:publicKey` returns appearance config (no system prompt!)
- [ ] `POST /v1/chat/message` creates a conversation on first call, appends on subsequent
- [ ] Origin enforcement rejects unknown origins
- [ ] Throttle returns 429 after the limit per `publicKey`
- [ ] Inactive widget returns 403
- [ ] OpenAI failure returns 503 with code `AI_SERVICE_*`
- [ ] No JWT required for any of these endpoints

## Next

→ [28 – Conversations Module](./28-backend-conversations-module.md)
