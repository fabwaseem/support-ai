import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export type ChatRole = 'system' | 'user' | 'assistant';

export type ChatMessage = ChatCompletionMessageParam;

export type ChatCompletionInput = {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  userId?: string;
};

export type ChatCompletionUsage = {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
};

export type ChatCompletionResult = {
  content: string;
  finishReason: string | null;
  model: string;
  usage: ChatCompletionUsage;
};
