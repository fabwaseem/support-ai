import {
  GatewayTimeoutException,
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI, { APIError } from 'openai';
import type { AppConfig } from '../../config/configuration';
import type { ChatCompletionInput, ChatCompletionResult } from './types';

@Injectable()
export class OpenAIService {
  private readonly client: OpenAI;
  private readonly defaultModel: string;
  private readonly logger = new Logger(OpenAIService.name);

  constructor(config: ConfigService<AppConfig, true>) {
    const apiKey = config.get('openai', { infer: true }).apiKey;
    this.defaultModel = config.get('openai', { infer: true }).defaultModel;
    this.client = new OpenAI({
      apiKey,
      timeout: 30_000,
      maxRetries: 2,
    });
  }

  private readonly embeddingModel = 'text-embedding-3-small';

  async embed(text: string): Promise<number[]> {
    const input = text.trim().slice(0, 8000);
    if (!input) return [];

    const res = await this.client.embeddings.create({
      model: this.embeddingModel,
      input,
    });

    return res.data[0]?.embedding ?? [];
  }

  async embedMany(texts: string[]): Promise<number[][]> {
    const inputs = texts
      .map((t) => t.trim().slice(0, 8000))
      .filter((t) => t.length > 0);
    if (inputs.length === 0) return [];

    const res = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: inputs,
    });

    return res.data
      .sort((a, b) => a.index - b.index)
      .map((row) => row.embedding);
  }

  async chat(input: ChatCompletionInput): Promise<ChatCompletionResult> {
    const model = input.model || this.defaultModel;
    const start = Date.now();

    try {
      const res = await this.client.chat.completions.create({
        model,
        messages: input.messages,
        temperature: input.temperature ?? 0.7,
        max_tokens: input.maxTokens ?? 512,
        user: input.userId,
      });

      const choice = res.choices[0];
      const content = choice?.message?.content ?? '';
      const usage = res.usage ?? {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0,
      };

      this.logger.debug(
        {
          model,
          latencyMs: Date.now() - start,
          usage,
          finishReason: choice?.finish_reason,
        },
        'openai.chat.success',
      );

      return {
        content,
        finishReason: choice?.finish_reason ?? null,
        model: res.model,
        usage: {
          promptTokens: usage.prompt_tokens,
          completionTokens: usage.completion_tokens,
          totalTokens: usage.total_tokens,
        },
      };
    } catch (err) {
      this.logger.warn(
        { err, model, latencyMs: Date.now() - start },
        'openai.chat.error',
      );
      this.throwMapped(err);
    }
  }

  private throwMapped(err: unknown): never {
    if (err instanceof APIError) {
      if (err.status === 401) {
        throw new InternalServerErrorException({
          code: 'OPENAI_AUTH_FAILED',
          message: 'AI service misconfigured',
        });
      }
      if (err.status === 429) {
        throw new ServiceUnavailableException({
          code: 'AI_SERVICE_BUSY',
          message: 'AI service is busy, please retry shortly',
        });
      }
      if (typeof err.status === 'number' && err.status >= 500) {
        throw new ServiceUnavailableException({
          code: 'AI_SERVICE_UNAVAILABLE',
          message: 'AI service is unavailable',
        });
      }
    }

    const name =
      typeof err === 'object' && err !== null && 'name' in err
        ? (err as { name?: unknown }).name
        : undefined;
    if (name === 'AbortError' || name === 'TimeoutError') {
      throw new GatewayTimeoutException({
        code: 'AI_TIMEOUT',
        message: 'AI service timed out',
      });
    }

    throw new ServiceUnavailableException({
      code: 'AI_ERROR',
      message: 'AI service error',
    });
  }
}
