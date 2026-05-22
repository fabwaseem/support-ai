import { createHash, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  AIModel as PrismaAIModel,
  AttachmentKind as PrismaAttachmentKind,
  MessageRole as PrismaMessageRole,
  WidgetPosition as PrismaWidgetPosition,
} from '../../../generated/client/client';
import { PrismaService } from '../../prisma/prisma.service';
import { resolveSystemPrompt } from '../../common/constants/default-system-prompt';
import { DocumentExtractorService } from '../storage/document-extractor.service';
import { classifyMime } from '../storage/file-policy';
import { StorageService } from '../storage/storage.service';
import { OpenAIService } from '../openai/openai.service';
import { RagService } from '../rag/rag.service';
import type { ChatMessage } from '../openai/types';
import type { AttachmentRefDto } from './dto/attachment-ref.dto';
import type { ChatMessageDto } from './dto/chat-message.dto';
import type { PresignUploadDto } from './dto/presign-upload.dto';
import type { InitVisitorSessionDto } from './dto/init-visitor-session.dto';
import { VisitorTokenService } from './visitor-token.service';

const VISITOR_TOKEN_TTL_SEC = 400 * 24 * 60 * 60;

type ResolvedWidget = {
  id: string;
  publicKey: string;
  isActive: boolean;
  systemPrompt: string | null;
  model: PrismaAIModel;
  temperature: number;
  maxTokens: number;
  businessContext: string;
  ragEnabled: boolean;
  ragTopK: number;
  allowedOrigins: string[];
  company: { name: string };
};

const HANDOFF_PATTERN =
  /\b(agent|human|representative|real person|speak to someone|talk to someone|customer service)\b/i;

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly openai: OpenAIService,
    private readonly storage: StorageService,
    private readonly documents: DocumentExtractorService,
    private readonly rag: RagService,
    private readonly visitorTokens: VisitorTokenService,
  ) {}

  async initVisitorSession(
    dto: InitVisitorSessionDto,
    userAgent: string | null,
  ) {
    const widget = await this.loadActiveWidget(dto.widgetPublicKey);

    if (dto.visitorToken?.trim()) {
      try {
        const { visitorId } = this.visitorTokens.verify(
          dto.visitorToken.trim(),
          dto.widgetPublicKey,
        );
        await this.upsertVisitor(widget.id, visitorId, userAgent);
        return this.issueSession(dto.widgetPublicKey, visitorId);
      } catch (err) {
        if (!(err instanceof UnauthorizedException)) throw err;
        // Expired or invalid token — issue a new visitor session.
      }
    }

    const visitorId = randomUUID();
    await this.upsertVisitor(widget.id, visitorId, userAgent);
    return this.issueSession(dto.widgetPublicKey, visitorId);
  }

  async getWidgetConfig(publicKey: string) {
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: {
        publicKey: true,
        isActive: true,
        brandColor: true,
        position: true,
        welcomeMessage: true,
        placeholder: true,
        botName: true,
        botAvatarUrl: true,
        launcherIconUrl: true,
        botAvatarSize: true,
        launcherIconSize: true,
        fontFamily: true,
        customCss: true,
        company: { select: { name: true } },
      },
    });
    if (!widget) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }
    if (!widget.isActive) {
      throw new ForbiddenException({
        code: 'WIDGET_INACTIVE',
        message: 'Widget is not active',
      });
    }
    return {
      publicKey: widget.publicKey,
      brandColor: widget.brandColor,
      position: this.fromPrismaPosition(widget.position),
      welcomeMessage: widget.welcomeMessage,
      placeholder: widget.placeholder,
      botName: widget.botName,
      botAvatarUrl: widget.botAvatarUrl,
      launcherIconUrl: widget.launcherIconUrl,
      botAvatarSize: widget.botAvatarSize,
      launcherIconSize: widget.launcherIconSize,
      companyName: widget.company.name,
      fontFamily: widget.fontFamily || 'inter',
      customCss: widget.customCss ?? '',
    };
  }

  async presignUpload(
    dto: PresignUploadDto,
    origin: string | null,
    visitorToken: string | null,
  ): Promise<{
    uploadUrl: string;
    storageKey: string;
    kind: 'image' | 'document';
    mimeType: string;
    fileName: string;
    fileSize: number;
    expiresIn: number;
  }> {
    const widget = await this.loadActiveWidget(dto.widgetPublicKey);
    this.assertOrigin(widget, origin);
    const visitorId = await this.resolveVisitorId(
      dto.widgetPublicKey,
      visitorToken,
    );
    await this.assertConversationAccess(
      widget.id,
      dto.conversationId,
      visitorId,
    );

    const result = await this.storage.createPresignedUpload({
      widgetId: widget.id,
      sessionId: dto.conversationId,
      fileName: dto.fileName,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
    });
    return result;
  }

  async sendMessage(
    dto: ChatMessageDto,
    origin: string | null,
    userAgent: string | null,
    visitorToken: string | null,
  ) {
    const text = dto.message?.trim() ?? '';
    const attachments = dto.attachments ?? [];
    if (!text && attachments.length === 0) {
      throw new BadRequestException({
        code: 'EMPTY_MESSAGE',
        message: 'Message or at least one attachment is required',
      });
    }

    const widget = await this.loadActiveWidget(dto.widgetPublicKey);
    this.assertOrigin(widget, origin);

    const visitorId = await this.resolveVisitorId(
      dto.widgetPublicKey,
      visitorToken,
    );

    const conversation = await this.assertConversationAccess(
      widget.id,
      dto.conversationId,
      visitorId,
    );

    for (const file of attachments) {
      this.storage.assertKeyScope(
        file.storageKey,
        widget.id,
        dto.conversationId,
      );
      await this.storage.assertObjectExists(file.storageKey);
    }

    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date(), origin, userAgent },
    });

    const userContent = await this.buildUserContentForAi(text, attachments);

    const userMessage = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: PrismaMessageRole.user,
        content: userContent,
        attachments: {
          create: await Promise.all(
            attachments.map(async (file) => ({
              kind: this.toPrismaKind(classifyMime(file.mimeType)!),
              mimeType: file.mimeType,
              fileName: file.fileName,
              fileSize: file.fileSize,
              storageKey: file.storageKey,
            })),
          ),
        },
      },
      include: { attachments: true },
    });

    const history = await this.prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      take: 40,
      include: { attachments: true },
    });

    const queryForRag = text || attachments.map((a) => a.fileName).join(' ');
    const ragMatches =
      widget.ragEnabled && queryForRag.trim()
        ? await this.rag.search(widget.id, queryForRag, widget.ragTopK)
        : [];

    if (this.shouldHandoff(queryForRag, widget.ragEnabled, ragMatches)) {
      const handoff = this.buildHandoffReply(widget.company.name);
      const saved = await this.prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: PrismaMessageRole.assistant,
          content: handoff,
          model: 'handoff',
        },
      });
      return {
        conversationId: conversation.id,
        messageId: saved.id,
        role: 'assistant' as const,
        content: handoff,
        createdAt: saved.createdAt,
        userMessage: {
          id: userMessage.id,
          role: 'user' as const,
          content: userMessage.content,
          createdAt: userMessage.createdAt,
          attachments: await this.mapAttachments(userMessage.attachments),
        },
      };
    }

    const systemPrompt = this.buildSystemPrompt(widget, ragMatches);

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...(await Promise.all(
        history.map((m) => this.toOpenAIMessage(m)),
      )),
    ];

    const result = await this.openai.chat({
      model: this.fromPrismaModel(widget.model),
      messages,
      temperature: widget.temperature,
      maxTokens: widget.maxTokens,
      userId: this.hashSession(visitorId),
    });

    const saved = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: PrismaMessageRole.assistant,
        content: result.content,
        tokensIn: result.usage.promptTokens,
        tokensOut: result.usage.completionTokens,
        model: result.model,
      },
    });

    return {
      conversationId: conversation.id,
      messageId: saved.id,
      role: 'assistant' as const,
      content: result.content,
      createdAt: saved.createdAt,
      userMessage: {
        id: userMessage.id,
        role: 'user' as const,
        content: userMessage.content,
        createdAt: userMessage.createdAt,
        attachments: await this.mapAttachments(userMessage.attachments),
      },
    };
  }

  async listConversations(
    publicKey: string,
    visitorToken: string | null,
  ) {
    const visitorId = await this.resolveVisitorId(publicKey, visitorToken);
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: { id: true, isActive: true, botName: true, botAvatarUrl: true },
    });
    if (!widget || !widget.isActive) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }

    const rows = await this.prisma.conversation.findMany({
      where: { widgetId: widget.id, sessionId: visitorId },
      orderBy: { updatedAt: 'desc' },
      take: 50,
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            content: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    return {
      visitorId,
      conversations: rows.map((row) => {
        const last = row.messages[0];
        return {
          id: row.id,
          updatedAt: row.updatedAt,
          preview: last ? this.previewText(last.content, last.role) : 'New conversation',
          lastMessageAt: last?.createdAt ?? row.createdAt,
        };
      }),
    };
  }

  async createConversation(
    publicKey: string,
    origin: string | null,
    userAgent: string | null,
    visitorToken: string | null,
  ) {
    const widget = await this.loadActiveWidget(publicKey);
    this.assertOrigin(widget, origin);
    const visitorId = await this.resolveVisitorId(publicKey, visitorToken);

    const conversation = await this.prisma.conversation.create({
      data: {
        widgetId: widget.id,
        sessionId: visitorId,
        origin,
        userAgent,
      },
    });

    return {
      conversationId: conversation.id,
      visitorId,
      createdAt: conversation.createdAt,
    };
  }

  async getConversation(
    publicKey: string,
    conversationId: string,
    visitorToken: string | null,
  ) {
    const visitorId = await this.resolveVisitorId(publicKey, visitorToken);
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: { id: true, isActive: true },
    });
    if (!widget || !widget.isActive) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }

    const conversation = await this.assertConversationAccess(
      widget.id,
      conversationId,
      visitorId,
    );

    const messages = await this.prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      include: { attachments: true },
    });

    return {
      conversationId: conversation.id,
      visitorId,
      messages: await Promise.all(
        messages.map(async (message) => ({
          id: message.id,
          role: this.fromPrismaRole(message.role),
          content: message.content,
          createdAt: message.createdAt,
          attachments: await this.mapAttachments(message.attachments),
        })),
      ),
    };
  }

  async exportTranscript(
    publicKey: string,
    conversationId: string,
    visitorToken: string | null,
  ): Promise<{ body: string; filename: string }> {
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: { id: true, isActive: true, botName: true },
    });
    if (!widget || !widget.isActive) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }

    const visitorId = await this.resolveVisitorId(publicKey, visitorToken);

    const conversation = await this.assertConversationAccess(
      widget.id,
      conversationId,
      visitorId,
    );

    const messages = await this.prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      include: { attachments: true },
    });

    const botName = widget.botName?.trim() || 'Support';
    const started = this.formatTranscriptTimestamp(conversation.createdAt);
    const exported = this.formatTranscriptTimestamp(new Date());
    const lines: string[] = [
      `Conversation with ${botName}`,
      `Started on ${started}`,
      '',
      '---',
      '',
    ];

    for (const message of messages) {
      if (message.role === PrismaMessageRole.system) continue;
      const label =
        message.role === PrismaMessageRole.user ? 'Visitor' : botName;
      const time = this.formatTranscriptMessageTime(message.createdAt);
      const text = this.transcriptMessageBody(message.content, message.attachments);
      if (!text) continue;
      lines.push(`${time} | ${label}: ${text}`, '');
    }

    lines.push('---', `Exported from ${botName} on ${exported}`);

    return {
      body: lines.join('\n'),
      filename: this.transcriptFilename(botName, conversation.createdAt, conversation.id),
    };
  }

  private issueSession(publicKey: string, visitorId: string) {
    return {
      visitorId,
      visitorToken: this.visitorTokens.sign(publicKey, visitorId),
      expiresIn: VISITOR_TOKEN_TTL_SEC,
    };
  }

  private async upsertVisitor(
    widgetId: string,
    visitorId: string,
    userAgent: string | null,
  ) {
    await this.prisma.widgetVisitor.upsert({
      where: { id: visitorId },
      create: {
        id: visitorId,
        widgetId,
        userAgent,
      },
      update: {
        lastSeenAt: new Date(),
        ...(userAgent ? { userAgent } : {}),
      },
    });
  }

  private async resolveVisitorId(
    publicKey: string,
    visitorToken: string | null | undefined,
  ): Promise<string> {
    if (!visitorToken?.trim()) {
      throw new UnauthorizedException({
        code: 'VISITOR_TOKEN_REQUIRED',
        message: 'Missing or invalid visitor token',
      });
    }

    const { visitorId } = this.visitorTokens.verify(
      visitorToken.trim(),
      publicKey,
    );
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: { id: true, isActive: true },
    });
    if (!widget?.isActive) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }
    await this.upsertVisitor(widget.id, visitorId, null);
    return visitorId;
  }

  private formatTranscriptTimestamp(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'longOffset',
    }).format(date);
  }

  private formatTranscriptMessageTime(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  private transcriptMessageBody(
    content: string,
    attachments: { fileName: string }[],
  ): string {
    const trimmed = content.trim();
    if (trimmed && !trimmed.startsWith('[Shared')) return trimmed;
    if (attachments.length > 0) {
      const names = attachments.map((a) => a.fileName).join(', ');
      return `[Attachment: ${names}]`;
    }
    return trimmed;
  }

  private transcriptFilename(
    botName: string,
    startedAt: Date,
    conversationId: string,
  ): string {
    const slug =
      botName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || 'support';
    const date = startedAt.toISOString().slice(0, 10).replace(/-/g, '_');
    const id = conversationId.replace(/[^a-z0-9]/gi, '');
    return `${slug}_${date}_${id}.txt`;
  }

  private previewText(content: string, role: PrismaMessageRole): string {
    const trimmed = content.trim();
    if (!trimmed) return role === PrismaMessageRole.user ? 'You sent a message' : 'New reply';
    if (trimmed.length <= 72) return trimmed;
    return `${trimmed.slice(0, 72)}…`;
  }

  private async assertConversationAccess(
    widgetId: string,
    conversationId: string,
    visitorId: string,
  ) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, widgetId, sessionId: visitorId },
    });
    if (!conversation) {
      throw new NotFoundException({
        code: 'CONVERSATION_NOT_FOUND',
        message: 'Conversation not found',
      });
    }
    return conversation;
  }

  private async loadActiveWidget(publicKey: string): Promise<ResolvedWidget> {
    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      include: { company: { select: { name: true } } },
    });
    if (!widget || !widget.isActive) {
      throw new ForbiddenException({
        code: 'WIDGET_INACTIVE',
        message: 'Widget not found or inactive',
      });
    }
    return widget;
  }

  private assertOrigin(widget: ResolvedWidget, origin: string | null): void {
    if (widget.allowedOrigins.length === 0) return;
    const host = origin ? this.hostFrom(origin) : null;
    if (!host || !widget.allowedOrigins.includes(host)) {
      throw new ForbiddenException({
        code: 'ORIGIN_NOT_ALLOWED',
        message: 'Origin not allowed for this widget',
      });
    }
  }

  private async buildUserContentForAi(
    text: string,
    attachments: AttachmentRefDto[],
  ): Promise<string> {
    let content =
      text ||
      (attachments.length > 0
        ? `[User shared ${attachments.length} file(s): ${attachments.map((a) => a.fileName).join(', ')}]`
        : '');

    for (const file of attachments) {
      const kind = classifyMime(file.mimeType);
      if (kind !== 'document') continue;

      const extracted = await this.documents.extractFromStorage(
        file.storageKey,
        file.mimeType,
        file.fileName,
      );
      content += `\n\n---\nFile: ${file.fileName}\n---\n${extracted}`;
    }

    return content.trim();
  }

  private async toOpenAIMessage(message: {
    role: PrismaMessageRole;
    content: string;
    attachments: {
      kind: PrismaAttachmentKind;
      mimeType: string;
      fileName: string;
      storageKey: string;
    }[];
  }): Promise<ChatMessage> {
    const role = this.fromPrismaRole(message.role);
    if (role === 'assistant' || role === 'system') {
      return { role, content: message.content };
    }

    let textContent = message.content;
    const documentAttachments = message.attachments.filter(
      (a) => a.kind === PrismaAttachmentKind.document,
    );
    for (const doc of documentAttachments) {
      const marker = `---\nFile: ${doc.fileName}\n---`;
      if (textContent.includes(marker)) continue;
      const extracted = await this.documents.extractFromStorage(
        doc.storageKey,
        doc.mimeType,
        doc.fileName,
      );
      textContent += `\n\n${marker}\n${extracted}`;
    }

    const imageAttachments = message.attachments.filter(
      (a) => a.kind === PrismaAttachmentKind.image,
    );

    if (imageAttachments.length === 0) {
      return { role: 'user', content: textContent };
    }

    const parts: Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string } }
    > = [{ type: 'text', text: textContent }];

    for (const img of imageAttachments) {
      const url = await this.storage.getReadUrl(img.storageKey);
      parts.push({ type: 'image_url', image_url: { url } });
    }

    return { role: 'user', content: parts };
  }

  private async mapAttachments(
    attachments: {
      id: string;
      kind: PrismaAttachmentKind;
      mimeType: string;
      fileName: string;
      fileSize: number;
      storageKey: string;
    }[],
  ) {
    return Promise.all(
      attachments.map(async (a) => ({
        id: a.id,
        kind: a.kind === PrismaAttachmentKind.image ? 'image' : 'document',
        mimeType: a.mimeType,
        fileName: a.fileName,
        fileSize: a.fileSize,
        url: await this.storage.getReadUrl(a.storageKey),
      })),
    );
  }

  private toPrismaKind(kind: 'image' | 'document'): PrismaAttachmentKind {
    return kind === 'image'
      ? PrismaAttachmentKind.image
      : PrismaAttachmentKind.document;
  }

  private fromPrismaPosition(p: PrismaWidgetPosition) {
    return p === PrismaWidgetPosition.bottom_left
      ? 'bottom-left'
      : 'bottom-right';
  }

  private fromPrismaModel(m: PrismaAIModel) {
    if (m === PrismaAIModel.gpt_4o) return 'gpt-4o';
    if (m === PrismaAIModel.gpt_3_5_turbo) return 'gpt-3.5-turbo';
    return 'gpt-4o-mini';
  }

  private fromPrismaRole(role: PrismaMessageRole): 'user' | 'assistant' | 'system' {
    if (role === PrismaMessageRole.assistant) return 'assistant';
    if (role === PrismaMessageRole.system) return 'system';
    return 'user';
  }

  private hostFrom(url: string): string | null {
    try {
      return new URL(url).hostname;
    } catch {
      return null;
    }
  }

  private hashSession(sessionId: string) {
    return createHash('sha256').update(sessionId).digest('hex').slice(0, 32);
  }

  private buildSystemPrompt(
    widget: ResolvedWidget,
    ragMatches: Awaited<ReturnType<RagService['search']>>,
  ): string {
    let prompt = resolveSystemPrompt(widget.systemPrompt).replace(
      /{{COMPANY_NAME}}/g,
      widget.company.name,
    );

    const context = widget.businessContext.trim();
    if (context) {
      prompt += `\n\n## Business context\n${context}`;
    }

    const ragContext = this.rag.formatContext(ragMatches);
    if (ragContext) {
      const weak = this.rag.isLowConfidence(ragMatches);
      prompt += `\n\n## Knowledge base\nUse the excerpts below as your primary source. Quote specific facts (names, emails, phone numbers, dates) when they appear in the text. Do not invent details.\n${weak ? 'Retrieval confidence is low — only state facts clearly present in the excerpts.\n' : ''}\n${ragContext}`;
    } else if (widget.ragEnabled) {
      prompt +=
        '\n\n## Knowledge base\nNo matching excerpts were retrieved. Say you could not find that in the uploaded knowledge base. Do not guess.';
    }

    return prompt;
  }

  private shouldHandoff(
    userText: string,
    _ragEnabled: boolean,
    _ragMatches: Awaited<ReturnType<RagService['search']>>,
  ): boolean {
    return HANDOFF_PATTERN.test(userText);
  }

  private buildHandoffReply(companyName: string): string {
    return `I want to make sure you get the right help. I do not have enough confidence to answer that from ${companyName}'s knowledge base. Please contact our support team and a human agent can assist you.`;
  }
}
