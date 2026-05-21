import { Injectable, NotFoundException } from '@nestjs/common';
import { MessageRole, Prisma } from '../../../generated/client/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CompaniesService } from '../companies/companies.service';

type DayCount = { date: string; count: number };

type DayMessages = { date: string; user: number; assistant: number };

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly companies: CompaniesService,
  ) {}

  async getOverview(ownerId: string, days: number) {
    const companyId = await this.companies.getSelectedCompanyId(ownerId);
    const widgets = await this.prisma.widget.findMany({
      where: { companyId },
      select: { id: true, name: true, isActive: true },
      orderBy: { name: 'asc' },
    });

    const widgetIds = widgets.map((w) => w.id);
    const periodDays = Math.min(90, Math.max(7, days));
    if (widgetIds.length === 0) {
      const end = new Date();
      const start = this.startOfDay(this.addDays(end, -periodDays + 1));
      const prevEnd = this.addDays(start, -1);
      const prevStart = this.startOfDay(this.addDays(prevEnd, -periodDays + 1));
      return this.emptyOverview(periodDays, start, end, prevStart, prevEnd);
    }

    return this.buildOverview(widgetIds, widgets, periodDays);
  }

  async getWidgetOverview(ownerId: string, widgetId: string, days: number) {
    const companyId = await this.companies.getSelectedCompanyId(ownerId);
    const widget = await this.prisma.widget.findFirst({
      where: { id: widgetId, companyId },
      select: {
        id: true,
        name: true,
        isActive: true,
        publicKey: true,
      },
    });
    if (!widget) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }

    const periodDays = Math.min(90, Math.max(7, days));
    const overview = await this.buildOverview(
      [widget.id],
      [{ id: widget.id, name: widget.name, isActive: widget.isActive }],
      periodDays,
    );

    return { widget, ...overview, byWidget: [] };
  }

  private async buildOverview(
    widgetIds: string[],
    widgets: { id: string; name: string; isActive: boolean }[],
    periodDays: number,
  ) {
    const end = new Date();
    const start = this.startOfDay(this.addDays(end, -periodDays + 1));
    const prevEnd = this.addDays(start, -1);
    const prevStart = this.startOfDay(this.addDays(prevEnd, -periodDays + 1));

    const convWhere = { widgetId: { in: widgetIds } };
    const convPeriod = { ...convWhere, createdAt: { gte: start, lte: end } };
    const convPrev = {
      ...convWhere,
      createdAt: { gte: prevStart, lte: prevEnd },
    };

    const msgBase = { conversation: { widgetId: { in: widgetIds } } };
    const msgPeriod = { ...msgBase, createdAt: { gte: start, lte: end } };
    const msgPrev = {
      ...msgBase,
      createdAt: { gte: prevStart, lte: prevEnd },
    };

    const [
      conversationsTotal,
      conversationsInPeriod,
      conversationsPrevPeriod,
      messagesTotal,
      messagesInPeriod,
      messagesPrevPeriod,
      userMessagesInPeriod,
      assistantMessagesInPeriod,
      handoffsInPeriod,
      visitorsTotal,
      visitorsNewInPeriod,
      tokensAgg,
      attachmentsInPeriod,
      knowledgeByStatus,
      engagedConversations,
      conversationDays,
      messageDays,
      visitorDays,
      byWidgetRows,
      byOriginRows,
      byHourRows,
      recentRows,
    ] = await Promise.all([
      this.prisma.conversation.count({ where: convWhere }),
      this.prisma.conversation.count({ where: convPeriod }),
      this.prisma.conversation.count({ where: convPrev }),
      this.prisma.message.count({ where: msgBase }),
      this.prisma.message.count({ where: msgPeriod }),
      this.prisma.message.count({ where: msgPrev }),
      this.prisma.message.count({
        where: { ...msgPeriod, role: MessageRole.user },
      }),
      this.prisma.message.count({
        where: { ...msgPeriod, role: MessageRole.assistant },
      }),
      this.prisma.message.count({
        where: { ...msgPeriod, role: MessageRole.assistant, model: 'handoff' },
      }),
      this.prisma.widgetVisitor.count({
        where: { widgetId: { in: widgetIds } },
      }),
      this.prisma.widgetVisitor.count({
        where: { widgetId: { in: widgetIds }, createdAt: { gte: start, lte: end } },
      }),
      this.prisma.message.aggregate({
        where: {
          ...msgPeriod,
          role: MessageRole.assistant,
        },
        _sum: { tokensIn: true, tokensOut: true },
      }),
      this.prisma.messageAttachment.count({
        where: {
          message: {
            conversation: { widgetId: { in: widgetIds } },
            createdAt: { gte: start, lte: end },
          },
        },
      }),
      this.prisma.knowledgeDocument.groupBy({
        by: ['status'],
        where: { widgetId: { in: widgetIds } },
        _count: { _all: true },
      }),
      this.countEngagedConversations(widgetIds, start, end),
      this.dailyConversationCounts(widgetIds, start, end),
      this.dailyMessageCounts(widgetIds, start, end),
      this.dailyVisitorCounts(widgetIds, start, end),
      this.statsByWidget(widgetIds, start, end),
      this.statsByOrigin(widgetIds, start, end),
      this.activityByHour(widgetIds, start, end),
      this.recentConversations(widgetIds),
    ]);

    const knowledgeTotal = knowledgeByStatus.reduce(
      (sum, row) => sum + row._count._all,
      0,
    );
    const knowledgeReady =
      knowledgeByStatus.find((r) => r.status === 'ready')?._count._all ?? 0;
    const knowledgeFailed =
      knowledgeByStatus.find((r) => r.status === 'failed')?._count._all ?? 0;

    const activeWidgets = widgets.filter((w) => w.isActive).length;
    const engagementRate =
      conversationsInPeriod > 0
        ? Math.round((engagedConversations / conversationsInPeriod) * 100)
        : 0;
    const avgMessagesPerConversation =
      conversationsInPeriod > 0
        ? Math.round((messagesInPeriod / conversationsInPeriod) * 10) / 10
        : 0;

    return {
      period: {
        days: periodDays,
        start: start.toISOString(),
        end: end.toISOString(),
        previousStart: prevStart.toISOString(),
        previousEnd: prevEnd.toISOString(),
      },
      summary: {
        widgets: { total: widgets.length, active: activeWidgets },
        conversations: {
          total: conversationsTotal,
          inPeriod: conversationsInPeriod,
          previousPeriod: conversationsPrevPeriod,
          changePercent: this.percentChange(
            conversationsInPeriod,
            conversationsPrevPeriod,
          ),
        },
        messages: {
          total: messagesTotal,
          inPeriod: messagesInPeriod,
          userInPeriod: userMessagesInPeriod,
          assistantInPeriod: assistantMessagesInPeriod,
          previousPeriod: messagesPrevPeriod,
          changePercent: this.percentChange(
            messagesInPeriod,
            messagesPrevPeriod,
          ),
        },
        visitors: {
          total: visitorsTotal,
          newInPeriod: visitorsNewInPeriod,
        },
        tokens: {
          inPeriodIn: tokensAgg._sum.tokensIn ?? 0,
          inPeriodOut: tokensAgg._sum.tokensOut ?? 0,
        },
        attachments: { inPeriod: attachmentsInPeriod },
        handoffs: { inPeriod: handoffsInPeriod },
        knowledge: {
          total: knowledgeTotal,
          ready: knowledgeReady,
          failed: knowledgeFailed,
        },
        engagementRate,
        avgMessagesPerConversation,
      },
      series: {
        conversations: this.fillDaySeries(start, end, conversationDays),
        messages: this.fillMessageSeries(start, end, messageDays),
        visitors: this.fillDaySeries(start, end, visitorDays),
      },
      byWidget: byWidgetRows.map((row) => ({
        widgetId: row.widgetId,
        name: widgets.find((w) => w.id === row.widgetId)?.name ?? 'Widget',
        isActive: widgets.find((w) => w.id === row.widgetId)?.isActive ?? false,
        conversations: row.conversations,
        messages: row.messages,
      })),
      byOrigin: byOriginRows,
      byHour: byHourRows,
      recentConversations: recentRows,
    };
  }

  private emptyOverview(
    periodDays: number,
    start: Date,
    end: Date,
    prevStart: Date,
    prevEnd: Date,
  ) {
    return {
      period: {
        days: periodDays,
        start: start.toISOString(),
        end: end.toISOString(),
        previousStart: prevStart.toISOString(),
        previousEnd: prevEnd.toISOString(),
      },
      summary: {
        widgets: { total: 0, active: 0 },
        conversations: {
          total: 0,
          inPeriod: 0,
          previousPeriod: 0,
          changePercent: 0,
        },
        messages: {
          total: 0,
          inPeriod: 0,
          userInPeriod: 0,
          assistantInPeriod: 0,
          previousPeriod: 0,
          changePercent: 0,
        },
        visitors: { total: 0, newInPeriod: 0 },
        tokens: { inPeriodIn: 0, inPeriodOut: 0 },
        attachments: { inPeriod: 0 },
        handoffs: { inPeriod: 0 },
        knowledge: { total: 0, ready: 0, failed: 0 },
        engagementRate: 0,
        avgMessagesPerConversation: 0,
      },
      series: {
        conversations: this.fillDaySeries(start, end, []),
        messages: this.fillMessageSeries(start, end, []),
        visitors: this.fillDaySeries(start, end, []),
      },
      byWidget: [],
      byOrigin: [],
      byHour: Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0 })),
      recentConversations: [],
    };
  }

  private async countEngagedConversations(
    widgetIds: string[],
    start: Date,
    end: Date,
  ): Promise<number> {
    const rows = await this.prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(DISTINCT c.id)::bigint AS count
      FROM conversations c
      INNER JOIN messages m ON m."conversationId" = c.id
      WHERE c."widgetId" IN (${Prisma.join(widgetIds)})
        AND c."createdAt" >= ${start}
        AND c."createdAt" <= ${end}
        AND m.role = 'assistant'
    `;
    return Number(rows[0]?.count ?? 0);
  }

  private async dailyConversationCounts(
    widgetIds: string[],
    start: Date,
    end: Date,
  ): Promise<DayCount[]> {
    const rows = await this.prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', c."createdAt") AS day, COUNT(*)::bigint AS count
      FROM conversations c
      WHERE c."widgetId" IN (${Prisma.join(widgetIds)})
        AND c."createdAt" >= ${start}
        AND c."createdAt" <= ${end}
      GROUP BY 1
      ORDER BY 1
    `;
    return rows.map((r) => ({
      date: this.formatDay(r.day),
      count: Number(r.count),
    }));
  }

  private async dailyMessageCounts(
    widgetIds: string[],
    start: Date,
    end: Date,
  ): Promise<DayMessages[]> {
    const rows = await this.prisma.$queryRaw<
      { day: Date; role: string; count: bigint }[]
    >`
      SELECT date_trunc('day', m."createdAt") AS day, m.role::text AS role, COUNT(*)::bigint AS count
      FROM messages m
      INNER JOIN conversations c ON c.id = m."conversationId"
      WHERE c."widgetId" IN (${Prisma.join(widgetIds)})
        AND m."createdAt" >= ${start}
        AND m."createdAt" <= ${end}
        AND m.role IN ('user', 'assistant')
      GROUP BY 1, 2
      ORDER BY 1
    `;
    const map = new Map<string, DayMessages>();
    for (const row of rows) {
      const date = this.formatDay(row.day);
      const entry = map.get(date) ?? { date, user: 0, assistant: 0 };
      if (row.role === 'user') entry.user = Number(row.count);
      if (row.role === 'assistant') entry.assistant = Number(row.count);
      map.set(date, entry);
    }
    return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  private async dailyVisitorCounts(
    widgetIds: string[],
    start: Date,
    end: Date,
  ): Promise<DayCount[]> {
    const rows = await this.prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', v."createdAt") AS day, COUNT(*)::bigint AS count
      FROM widget_visitors v
      WHERE v."widgetId" IN (${Prisma.join(widgetIds)})
        AND v."createdAt" >= ${start}
        AND v."createdAt" <= ${end}
      GROUP BY 1
      ORDER BY 1
    `;
    return rows.map((r) => ({
      date: this.formatDay(r.day),
      count: Number(r.count),
    }));
  }

  private async statsByWidget(
    widgetIds: string[],
    start: Date,
    end: Date,
  ) {
    const convRows = await this.prisma.conversation.groupBy({
      by: ['widgetId'],
      where: {
        widgetId: { in: widgetIds },
        createdAt: { gte: start, lte: end },
      },
      _count: { _all: true },
    });

    const msgRows = await this.prisma.$queryRaw<
      { widgetId: string; count: bigint }[]
    >`
      SELECT c."widgetId" AS "widgetId", COUNT(m.id)::bigint AS count
      FROM messages m
      INNER JOIN conversations c ON c.id = m."conversationId"
      WHERE c."widgetId" IN (${Prisma.join(widgetIds)})
        AND m."createdAt" >= ${start}
        AND m."createdAt" <= ${end}
      GROUP BY c."widgetId"
    `;

    const msgMap = new Map(
      msgRows.map((r) => [r.widgetId, Number(r.count)]),
    );

    return widgetIds.map((widgetId) => ({
      widgetId,
      conversations:
        convRows.find((r) => r.widgetId === widgetId)?._count._all ?? 0,
      messages: msgMap.get(widgetId) ?? 0,
    }));
  }

  private async statsByOrigin(
    widgetIds: string[],
    start: Date,
    end: Date,
  ) {
    const rows = await this.prisma.conversation.groupBy({
      by: ['origin'],
      where: {
        widgetId: { in: widgetIds },
        createdAt: { gte: start, lte: end },
      },
      _count: { _all: true },
    });

    return rows
      .map((row) => ({
        origin: row.origin?.trim() || 'Direct / unknown',
        count: row._count._all,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }

  private async activityByHour(
    widgetIds: string[],
    start: Date,
    end: Date,
  ) {
    const rows = await this.prisma.$queryRaw<{ hour: number; count: bigint }[]>`
      SELECT EXTRACT(HOUR FROM m."createdAt" AT TIME ZONE 'UTC')::int AS hour,
             COUNT(*)::bigint AS count
      FROM messages m
      INNER JOIN conversations c ON c.id = m."conversationId"
      WHERE c."widgetId" IN (${Prisma.join(widgetIds)})
        AND m."createdAt" >= ${start}
        AND m."createdAt" <= ${end}
      GROUP BY 1
      ORDER BY 1
    `;

    const map = new Map(rows.map((r) => [r.hour, Number(r.count)]));
    return Array.from({ length: 24 }, (_, hour) => ({
      hour,
      count: map.get(hour) ?? 0,
    }));
  }

  private async recentConversations(widgetIds: string[]) {
    const rows = await this.prisma.conversation.findMany({
      where: { widgetId: { in: widgetIds } },
      orderBy: { updatedAt: 'desc' },
      take: 8,
      select: {
        id: true,
        widgetId: true,
        updatedAt: true,
        origin: true,
        widget: { select: { name: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { content: true, role: true },
        },
        _count: { select: { messages: true } },
      },
    });

    return rows.map((row) => {
      const last = row.messages[0];
      const preview = last
        ? last.content.slice(0, 120).replace(/\s+/g, ' ')
        : 'New conversation';
      return {
        id: row.id,
        widgetId: row.widgetId,
        widgetName: row.widget.name,
        updatedAt: row.updatedAt.toISOString(),
        origin: row.origin,
        messageCount: row._count.messages,
        preview,
      };
    });
  }

  private fillDaySeries(start: Date, end: Date, rows: DayCount[]) {
    const map = new Map(rows.map((r) => [r.date, r.count]));
    const out: DayCount[] = [];
    for (let d = new Date(start); d <= end; d = this.addDays(d, 1)) {
      const key = this.formatDay(d);
      out.push({ date: key, count: map.get(key) ?? 0 });
    }
    return out;
  }

  private fillMessageSeries(start: Date, end: Date, rows: DayMessages[]) {
    const map = new Map(rows.map((r) => [r.date, r]));
    const out: DayMessages[] = [];
    for (let d = new Date(start); d <= end; d = this.addDays(d, 1)) {
      const key = this.formatDay(d);
      out.push(map.get(key) ?? { date: key, user: 0, assistant: 0 });
    }
    return out;
  }

  private percentChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  private startOfDay(date: Date): Date {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }

  private addDays(date: Date, days: number): Date {
    const d = new Date(date);
    d.setUTCDate(d.getUTCDate() + days);
    return d;
  }

  private formatDay(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
}
