import { Injectable, NotFoundException } from '@nestjs/common';
import {
  AttachmentKind as PrismaAttachmentKind,
  MessageRole as PrismaMessageRole,
} from '../../../generated/client/client';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class ConversationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async listForWidget(
    ownerId: string,
    widgetId: string,
    limit: number,
    offset: number,
  ) {
    await this.assertWidgetOwned(ownerId, widgetId);

    const [items, total] = await this.prisma.$transaction([
      this.prisma.conversation.findMany({
        where: { widgetId },
        orderBy: { updatedAt: 'desc' },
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
            orderBy: { createdAt: 'desc' },
            select: { content: true, role: true, createdAt: true },
          },
        },
      }),
      this.prisma.conversation.count({ where: { widgetId } }),
    ]);

    return {
      items: items.map((conversation) => ({
        id: conversation.id,
        sessionId: conversation.sessionId,
        origin: conversation.origin,
        messageCount: conversation._count.messages,
        lastMessage: conversation.messages[0] ?? null,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      })),
      total,
      limit,
      offset,
    };
  }

  async findOne(ownerId: string, id: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id, widget: { company: { ownerId } } },
      include: {
        widget: {
          select: { id: true, name: true, publicKey: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { attachments: true },
        },
      },
    });
    if (!conversation) {
      throw new NotFoundException({
        code: 'CONVERSATION_NOT_FOUND',
        message: 'Conversation not found',
      });
    }

    const messages = await Promise.all(
      conversation.messages.map(async (message) => ({
        id: message.id,
        role: this.fromPrismaRole(message.role),
        content: message.content,
        createdAt: message.createdAt,
        attachments: await Promise.all(
          message.attachments.map(async (a) => ({
            id: a.id,
            kind:
              a.kind === PrismaAttachmentKind.image ? 'image' : 'document',
            mimeType: a.mimeType,
            fileName: a.fileName,
            fileSize: a.fileSize,
            url: await this.storage.getReadUrl(a.storageKey),
          })),
        ),
      })),
    );

    return {
      id: conversation.id,
      sessionId: conversation.sessionId,
      origin: conversation.origin,
      userAgent: conversation.userAgent,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      widget: conversation.widget,
      messages,
    };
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
    if (!widget) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }
  }

  private fromPrismaRole(
    role: PrismaMessageRole,
  ): 'user' | 'assistant' | 'system' {
    if (role === PrismaMessageRole.assistant) return 'assistant';
    if (role === PrismaMessageRole.system) return 'system';
    return 'user';
  }
}
