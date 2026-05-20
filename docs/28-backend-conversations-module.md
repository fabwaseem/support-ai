# 28 – Backend: Conversations Module

## Goal

Authenticated endpoints for the dashboard to **read** conversations and messages (this is the SaaS user's view, not the widget's).

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/widgets/:widgetId/conversations` | JWT | List conversations for a widget (paginated) |
| GET | `/v1/conversations/:id` | JWT | Get one conversation with messages |
| DELETE | `/v1/conversations/:id` | JWT | Delete a conversation (and its messages) |

## DTOs

```ts
// dto/list-conversations.query.dto.ts
import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class ListConversationsQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit: number = 20;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  offset: number = 0;
}
```

## Service

```ts
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ConversationsService {
  constructor(private prisma: PrismaService) {}

  async listForWidget(ownerId: string, widgetId: string, limit: number, offset: number) {
    await this.assertWidgetOwned(ownerId, widgetId);

    const [items, total] = await this.prisma.$transaction([
      this.prisma.conversation.findMany({
        where: { widgetId },
        orderBy: { updatedAt: "desc" },
        take: limit,
        skip: offset,
        select: {
          id: true,
          sessionId: true,
          origin: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { messages: true } },
          messages: {
            take: 1,
            orderBy: { createdAt: "desc" },
            select: { content: true, role: true, createdAt: true },
          },
        },
      }),
      this.prisma.conversation.count({ where: { widgetId } }),
    ]);

    return {
      items: items.map((c) => ({
        id: c.id,
        sessionId: c.sessionId,
        origin: c.origin,
        messageCount: c._count.messages,
        lastMessage: c.messages[0] ?? null,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
      total, limit, offset,
    };
  }

  async findOne(ownerId: string, id: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id, widget: { company: { ownerId } } },
      include: {
        widget: { select: { id: true, name: true, publicKey: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!conversation) throw new NotFoundException({ code: "CONVERSATION_NOT_FOUND", message: "Conversation not found" });
    return conversation;
  }

  async remove(ownerId: string, id: string) {
    await this.findOne(ownerId, id);
    await this.prisma.conversation.delete({ where: { id } });
    return { ok: true };
  }

  private async assertWidgetOwned(ownerId: string, widgetId: string) {
    const widget = await this.prisma.widget.findFirst({
      where: { id: widgetId, company: { ownerId } },
      select: { id: true },
    });
    if (!widget) throw new NotFoundException({ code: "WIDGET_NOT_FOUND", message: "Widget not found" });
  }
}
```

## Controller

```ts
import { Controller, Delete, Get, Param, Query } from "@nestjs/common";
import { ConversationsService } from "./conversations.service";
import { ListConversationsQueryDto } from "./dto/list-conversations.query.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@Controller({ version: "1" })
export class ConversationsController {
  constructor(private readonly convs: ConversationsService) {}

  @Get("widgets/:widgetId/conversations")
  list(
    @CurrentUser() user: { id: string },
    @Param("widgetId") widgetId: string,
    @Query() query: ListConversationsQueryDto,
  ) {
    return this.convs.listForWidget(user.id, widgetId, query.limit, query.offset);
  }

  @Get("conversations/:id")
  findOne(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.convs.findOne(user.id, id);
  }

  @Delete("conversations/:id")
  remove(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.convs.remove(user.id, id);
  }
}
```

## Module

```ts
import { Module } from "@nestjs/common";
import { ConversationsController } from "./conversations.controller";
import { ConversationsService } from "./conversations.service";

@Module({
  controllers: [ConversationsController],
  providers: [ConversationsService],
})
export class ConversationsModule {}
```

## Dashboard UI (mention)

In the frontend (see step 11 widget overview & step 09 dashboard), we add:

- `/companies/:c/widgets/:w/conversations` — list page using `GET /v1/widgets/:w/conversations`
- `/companies/:c/widgets/:w/conversations/:id` — detail with transcript, using `GET /v1/conversations/:id`

The list shows: started date, last message preview, message count, origin domain. Clicking opens a `Sheet` (drawer) with the full transcript.

## Pagination contract

```json
{
  "items": [/* ... */],
  "total": 137,
  "limit": 20,
  "offset": 0
}
```

The frontend uses `total` to drive pagination controls; cursor pagination can come later.

## Acceptance criteria

- [ ] List endpoint requires ownership of the parent widget
- [ ] Detail endpoint returns messages in chronological order
- [ ] `lastMessage` preview is present in list response
- [ ] Delete cascades child messages
- [ ] Returns `404 CONVERSATION_NOT_FOUND` (not 403) for foreign resources

## Next

→ [29 – Embeddable Widget Script](./29-embeddable-widget-script.md)
