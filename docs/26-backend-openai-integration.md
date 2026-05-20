# 26 – Backend: OpenAI Integration

## Goal

Wrap the OpenAI SDK in a thin, testable service. Everything that talks to OpenAI goes through it — no direct SDK use in controllers or other modules.

## Why a wrapper

- Single place to set the API key, organization, base URL
- Single place to map OpenAI errors → our domain errors (`AI_SERVICE_BUSY`, `AI_TIMEOUT`, …)
- Easy to mock in tests
- Easy to swap for Anthropic / Together / OpenRouter later

## Files

```
modules/openai/
├── openai.module.ts
├── openai.service.ts
└── types.ts
```

## Types

```ts
// modules/openai/types.ts
export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatCompletionInput = {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  userId?: string; // OpenAI's anti-abuse param (we pass session ID hashed)
};

export type ChatCompletionResult = {
  content: string;
  finishReason: string | null;
  model: string;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
};
```

## Service

```ts
import { Injectable, Logger, ServiceUnavailableException, GatewayTimeoutException, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI, { APIError } from "openai";
import { ChatCompletionInput, ChatCompletionResult } from "./types";

@Injectable()
export class OpenAIService {
  private readonly client: OpenAI;
  private readonly defaultModel: string;
  private readonly logger = new Logger(OpenAIService.name);

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({
      apiKey: this.config.getOrThrow<string>("openai.apiKey"),
      timeout: 30_000,
      maxRetries: 2,
    });
    this.defaultModel = this.config.getOrThrow<string>("openai.defaultModel");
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
      const content = choice?.message?.content ?? "";
      const usage = res.usage ?? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

      this.logger.debug({
        model,
        latencyMs: Date.now() - start,
        usage,
        finishReason: choice?.finish_reason,
      }, "openai.chat.success");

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
      this.logger.warn({ err, model, latencyMs: Date.now() - start }, "openai.chat.error");
      this.throwMapped(err);
    }
  }

  private throwMapped(err: unknown): never {
    if (err instanceof APIError) {
      if (err.status === 401) {
        throw new InternalServerErrorException({ code: "OPENAI_AUTH_FAILED", message: "AI service misconfigured" });
      }
      if (err.status === 429) {
        throw new ServiceUnavailableException({ code: "AI_SERVICE_BUSY", message: "AI service is busy, please retry shortly" });
      }
      if (err.status && err.status >= 500) {
        throw new ServiceUnavailableException({ code: "AI_SERVICE_UNAVAILABLE", message: "AI service is unavailable" });
      }
    }
    // Timeout / abort
    if ((err as { name?: string })?.name === "AbortError") {
      throw new GatewayTimeoutException({ code: "AI_TIMEOUT", message: "AI service timed out" });
    }
    throw new ServiceUnavailableException({ code: "AI_ERROR", message: "AI service error" });
  }
}
```

## Module

```ts
import { Global, Module } from "@nestjs/common";
import { OpenAIService } from "./openai.service";

@Global()
@Module({
  providers: [OpenAIService],
  exports: [OpenAIService],
})
export class OpenAIModule {}
```

Made `@Global()` so we don't import it in every consumer.

## Model name mapping

Our Prisma enum stores names with underscores (`gpt_4o_mini`) because Prisma enums can't contain dots/hyphens. Convert to OpenAI's dotted form in the chat service before calling:

```ts
function toOpenAIModel(modelEnum: string): string {
  return modelEnum.replace(/^gpt_/, "gpt-").replace(/_/g, ".").replace("gpt-3.5.turbo", "gpt-3.5-turbo");
}
```

Cleaner: store the OpenAI string directly in the DB (as a TEXT field with a Zod-validated enum). Either approach is fine; we keep the Prisma enum for self-documentation.

## Cost optimization hooks (post-MVP)

- **Prompt prefix caching**: keep `systemPrompt` first in `messages` so OpenAI's automatic prefix cache (announced 2024-10) kicks in.
- **Model tiers**: route to `gpt-4o-mini` by default, `gpt-4o` only when user opts in.
- **Max tokens**: cap at 512 in MVP. We'll let users raise it once we bill them.
- **Streaming**: not in MVP. Adding it later is straightforward (`stream: true` + SSE).

## Test stub

For unit testing the chat service, inject a fake:

```ts
{
  provide: OpenAIService,
  useValue: { chat: jest.fn().mockResolvedValue({ content: "Hi!", usage: { ... } }) },
}
```

## Acceptance criteria

- [ ] `OpenAIService.chat` returns text and usage stats
- [ ] 429 from OpenAI → 503 `AI_SERVICE_BUSY`
- [ ] 5xx from OpenAI → 503 `AI_SERVICE_UNAVAILABLE`
- [ ] Timeout (30 s) → 504 `AI_TIMEOUT`
- [ ] Service is `@Global()`, importable without listing in every module

## Next

→ [27 – Chat Module (Public Widget API)](./27-backend-chat-module.md)
