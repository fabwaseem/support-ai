import { z } from "zod";

export const widgetPositionSchema = z.enum(["bottom-right", "bottom-left"]);
export const aiModelSchema = z.enum(["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"]);

export const widgetCreateSchema = z.object({
  name: z.string().min(2).max(80),
  welcomeMessage: z.string().min(1).max(500),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: widgetPositionSchema,
  model: aiModelSchema,
  systemPrompt: z.string().min(10).max(4000),
});

export type WidgetCreateInput = z.infer<typeof widgetCreateSchema>;

export const widgetUpdateSchema = z.object({
  name: z.string().min(2).max(80),
  botName: z.string().min(1).max(40),
  botAvatarUrl: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: widgetPositionSchema,
  welcomeMessage: z.string().min(1).max(500),
  placeholder: z.string().min(1).max(80),
  systemPrompt: z.string().min(10).max(4000),
  model: aiModelSchema,
  temperature: z.number().min(0).max(1),
  maxTokens: z.number().int().min(256).max(2048),
  businessContext: z.string().max(8000),
  ragEnabled: z.boolean(),
  ragTopK: z.number().int().min(1).max(12),
  allowedOrigins: z.array(z.string()),
  isActive: z.boolean(),
});

export type WidgetUpdateInput = z.infer<typeof widgetUpdateSchema>;

export const DEFAULT_SYSTEM_PROMPT =
  "You are a helpful, friendly customer support assistant for {{COMPANY_NAME}}.\nAnswer concisely. If you don't know the answer, politely say so and suggest the customer email support. Never make up product information.";

export const BRAND_PRESETS = [
  "#0F172A",
  "#2563EB",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#8B5CF6",
] as const;
