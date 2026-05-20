import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OpenAIService } from '../openai/openai.service';
import { cosineSimilarity } from './similarity';

export type RagMatch = {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  content: string;
  score: number;
};

/** Only used for optional logging; answers always go to the LLM when context exists. */
const LOW_CONFIDENCE_THRESHOLD = 0.45;

@Injectable()
export class RagService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly openai: OpenAIService,
  ) {}

  async search(
    widgetId: string,
    query: string,
    topK: number,
  ): Promise<RagMatch[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const chunks = await this.prisma.knowledgeChunk.findMany({
      where: {
        widgetId,
        document: { status: 'ready' },
      },
      include: {
        document: { select: { id: true, title: true } },
      },
    });

    if (chunks.length === 0) return [];

    const embedQuery = this.expandQueryForEmbedding(trimmed);
    const queryEmbedding = await this.openai.embed(embedQuery);
    const terms = this.extractSearchTerms(trimmed);

    const scored = chunks
      .map((chunk) => {
        const vector = this.parseEmbedding(chunk.embedding);
        const semantic = cosineSimilarity(queryEmbedding, vector);
        const keyword = this.keywordScore(terms, chunk.content);
        const score = semantic * 0.65 + keyword * 0.35;
        return {
          chunkId: chunk.id,
          documentId: chunk.document.id,
          documentTitle: chunk.document.title,
          content: chunk.content,
          score,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    const filtered = scored.filter(
      (row) => row.score >= 0.12 || this.keywordScore(terms, row.content) > 0,
    );
    return (filtered.length > 0 ? filtered : scored).slice(0, topK);
  }

  isLowConfidence(matches: RagMatch[]): boolean {
    if (matches.length === 0) return true;
    return (matches[0]?.score ?? 0) < LOW_CONFIDENCE_THRESHOLD;
  }

  formatContext(matches: RagMatch[]): string {
    if (matches.length === 0) return '';
    return matches
      .map(
        (m, i) =>
          `[Source ${i + 1}: ${m.documentTitle}]\n${m.content}`,
      )
      .join('\n\n---\n\n');
  }

  private parseEmbedding(value: unknown): number[] {
    if (!Array.isArray(value)) return [];
    return value.filter((n): n is number => typeof n === 'number');
  }

  private expandQueryForEmbedding(query: string): string {
    if (query.length >= 48) return query;
    return `Relevant knowledge base information to answer the customer question: ${query}`;
  }

  private extractSearchTerms(query: string): string[] {
    const stop = new Set([
      'who',
      'what',
      'when',
      'where',
      'why',
      'how',
      'is',
      'are',
      'the',
      'a',
      'an',
      'of',
      'for',
      'to',
      'in',
      'on',
      'at',
      'my',
      'me',
      'please',
      'tell',
    ]);
    return [
      ...new Set(
        query
          .toLowerCase()
          .split(/[^a-z0-9@.+_-]+/i)
          .map((t) => t.trim())
          .filter((t) => t.length >= 2 && !stop.has(t)),
      ),
    ];
  }

  private keywordScore(terms: string[], content: string): number {
    if (terms.length === 0) return 0;
    const hay = content.toLowerCase();
    let hits = 0;
    for (const term of terms) {
      if (hay.includes(term)) hits++;
    }
    return hits / terms.length;
  }
}
