import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  KnowledgeDocStatus as PrismaKnowledgeDocStatus,
  KnowledgeSourceType as PrismaKnowledgeSourceType,
} from '../../../generated/client/client';
import { PrismaService } from '../../prisma/prisma.service';
import { OpenAIService } from '../openai/openai.service';
import { chunkText } from '../rag/text-chunker';
import { DocumentExtractorService } from '../storage/document-extractor.service';
import { StorageService } from '../storage/storage.service';
import type { CreateKnowledgeTextDto } from './dto/create-knowledge-text.dto';
import type { CreateKnowledgeUploadDto } from './dto/create-knowledge-upload.dto';
import type { PresignKnowledgeDto } from './dto/presign-knowledge.dto';

const MAX_DOCS_PER_WIDGET = 50;
const PREVIEW_CHARS = 1200;

@Injectable()
export class KnowledgeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly documents: DocumentExtractorService,
    private readonly openai: OpenAIService,
  ) {}

  async list(ownerId: string, widgetId: string) {
    await this.assertWidgetAccess(ownerId, widgetId);
    const rows = await this.prisma.knowledgeDocument.findMany({
      where: { widgetId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.toApi(row));
  }

  async findOne(ownerId: string, widgetId: string, docId: string) {
    await this.assertWidgetAccess(ownerId, widgetId);
    const doc = await this.prisma.knowledgeDocument.findFirst({
      where: { id: docId, widgetId },
    });
    if (!doc) {
      throw new NotFoundException({
        code: 'KNOWLEDGE_NOT_FOUND',
        message: 'Knowledge document not found',
      });
    }
    return this.toApi(doc);
  }

  async getContent(ownerId: string, widgetId: string, docId: string) {
    await this.assertWidgetAccess(ownerId, widgetId);
    const row = await this.prisma.knowledgeDocument.findFirst({
      where: { id: docId, widgetId },
    });
    if (!row) {
      throw new NotFoundException({
        code: 'KNOWLEDGE_NOT_FOUND',
        message: 'Knowledge document not found',
      });
    }

    const doc = this.toApi(row);
    if (doc.status !== 'ready') {
      return { ...doc, content: row.contentPreview };
    }

    const fullText = await this.resolveFullText(
      {
        id: row.id,
        sourceType: row.sourceType,
        storageKey: row.storageKey,
        mimeType: row.mimeType,
        fileName: row.fileName,
        title: row.title,
        contentPreview: row.contentPreview,
      },
    );
    return { ...doc, content: fullText };
  }

  async presign(
    ownerId: string,
    widgetId: string,
    dto: PresignKnowledgeDto,
  ) {
    await this.assertWidgetAccess(ownerId, widgetId);
    await this.assertDocCapacity(widgetId);
    return this.storage.createPresignedKnowledgeUpload({
      widgetId,
      fileName: dto.fileName,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
    });
  }

  async createFromUpload(
    ownerId: string,
    widgetId: string,
    dto: CreateKnowledgeUploadDto,
  ) {
    await this.assertWidgetAccess(ownerId, widgetId);
    await this.assertDocCapacity(widgetId);

    this.storage.assertKnowledgeKeyScope(dto.storageKey, widgetId);
    await this.storage.assertObjectExists(dto.storageKey);

    const title = dto.title?.trim() || dto.fileName;

    const doc = await this.prisma.knowledgeDocument.create({
      data: {
        widgetId,
        title,
        sourceType: PrismaKnowledgeSourceType.upload,
        fileName: dto.fileName,
        mimeType: dto.mimeType,
        storageKey: dto.storageKey,
        status: PrismaKnowledgeDocStatus.pending,
      },
    });

    return this.indexDocument(doc.id);
  }

  async createFromText(
    ownerId: string,
    widgetId: string,
    dto: CreateKnowledgeTextDto,
  ) {
    await this.assertWidgetAccess(ownerId, widgetId);
    await this.assertDocCapacity(widgetId);

    const content = dto.content.trim();
    const doc = await this.prisma.knowledgeDocument.create({
      data: {
        widgetId,
        title: dto.title.trim(),
        sourceType: PrismaKnowledgeSourceType.text,
        contentPreview: content,
        fullTextLength: content.length,
        status: PrismaKnowledgeDocStatus.pending,
      },
    });

    return this.indexDocument(doc.id, content);
  }

  async reindex(ownerId: string, widgetId: string, docId: string) {
    await this.findOne(ownerId, widgetId, docId);
    return this.indexDocument(docId);
  }

  async remove(ownerId: string, widgetId: string, docId: string) {
    await this.findOne(ownerId, widgetId, docId);
    await this.prisma.knowledgeChunk.deleteMany({ where: { documentId: docId } });
    await this.prisma.knowledgeDocument.delete({ where: { id: docId } });
    return { ok: true };
  }

  private async indexDocument(docId: string, inlineText?: string) {
    const doc = await this.prisma.knowledgeDocument.findUnique({
      where: { id: docId },
    });
    if (!doc) {
      throw new NotFoundException({
        code: 'KNOWLEDGE_NOT_FOUND',
        message: 'Knowledge document not found',
      });
    }

    await this.prisma.knowledgeDocument.update({
      where: { id: docId },
      data: {
        status: PrismaKnowledgeDocStatus.indexing,
        errorMessage: null,
      },
    });

    try {
      const fullText = await this.resolveFullText(
        { ...doc, id: doc.id },
        inlineText,
      );
      if (!fullText.trim()) {
        throw new BadRequestException({
          code: 'EMPTY_DOCUMENT',
          message: 'Document has no extractable text',
        });
      }

      const rawChunks = chunkText(fullText, 700, 120);
      const prefix = `[${doc.title}]\n`;
      const chunks = rawChunks.map((c) =>
        c.startsWith(prefix) ? c : `${prefix}${c}`,
      );
      if (chunks.length === 0) {
        throw new BadRequestException({
          code: 'EMPTY_DOCUMENT',
          message: 'Document has no indexable content',
        });
      }

      await this.prisma.knowledgeChunk.deleteMany({
        where: { documentId: docId },
      });

      const embeddings = await this.openai.embedMany(chunks);
      if (embeddings.length !== chunks.length) {
        throw new Error('Embedding count mismatch');
      }

      await this.prisma.knowledgeChunk.createMany({
        data: chunks.map((content, chunkIndex) => ({
          documentId: docId,
          widgetId: doc.widgetId,
          chunkIndex,
          content,
          embedding: embeddings[chunkIndex]!,
        })),
      });

      const updated = await this.prisma.knowledgeDocument.update({
        where: { id: docId },
        data: {
          status: PrismaKnowledgeDocStatus.ready,
          contentPreview: fullText.slice(0, PREVIEW_CHARS),
          fullTextLength: fullText.length,
          chunkCount: chunks.length,
          errorMessage: null,
        },
      });

      return this.toApi(updated);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Indexing failed';
      const failed = await this.prisma.knowledgeDocument.update({
        where: { id: docId },
        data: {
          status: PrismaKnowledgeDocStatus.failed,
          errorMessage: message.slice(0, 500),
        },
      });
      return this.toApi(failed);
    }
  }

  private async resolveFullText(
    doc: {
      id: string;
      sourceType: PrismaKnowledgeSourceType;
      storageKey: string | null;
      mimeType: string | null;
      fileName: string | null;
      title: string;
      contentPreview: string;
    },
    inlineText?: string,
  ): Promise<string> {
    if (inlineText) return inlineText;

    if (doc.sourceType === PrismaKnowledgeSourceType.text) {
      const chunks = await this.prisma.knowledgeChunk.findMany({
        where: { documentId: doc.id },
        orderBy: { chunkIndex: 'asc' },
        select: { content: true },
      });
      if (chunks.length > 0) {
        return chunks.map((c) => c.content).join('\n\n');
      }
      return doc.contentPreview;
    }

    if (!doc.storageKey) {
      return doc.contentPreview;
    }

    return this.documents.extractFromStorage(
      doc.storageKey,
      doc.mimeType ?? 'application/octet-stream',
      doc.fileName ?? doc.title,
      { forKnowledge: true },
    );
  }

  private async assertWidgetAccess(ownerId: string, widgetId: string) {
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

  private async assertDocCapacity(widgetId: string) {
    const count = await this.prisma.knowledgeDocument.count({
      where: { widgetId },
    });
    if (count >= MAX_DOCS_PER_WIDGET) {
      throw new BadRequestException({
        code: 'KNOWLEDGE_LIMIT',
        message: `Maximum ${MAX_DOCS_PER_WIDGET} knowledge documents per widget`,
      });
    }
  }

  private toApi(
    doc: {
    id: string;
    widgetId: string;
    title: string;
    sourceType: PrismaKnowledgeSourceType;
    fileName: string | null;
    mimeType: string | null;
    storageKey: string | null;
    contentPreview: string;
    fullTextLength: number;
    status: PrismaKnowledgeDocStatus;
    errorMessage: string | null;
    chunkCount: number;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: doc.id,
      widgetId: doc.widgetId,
      title: doc.title,
      sourceType:
        doc.sourceType === PrismaKnowledgeSourceType.upload ? 'upload' : 'text',
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      contentPreview:
        doc.contentPreview.length > PREVIEW_CHARS
          ? `${doc.contentPreview.slice(0, PREVIEW_CHARS)}…`
          : doc.contentPreview,
      fullTextLength: doc.fullTextLength,
      status: doc.status,
      errorMessage: doc.errorMessage,
      chunkCount: doc.chunkCount,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
