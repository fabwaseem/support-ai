import { z } from "zod";
import { validateWidgetCustomCss } from "@/lib/widget-custom-css";

export const widgetPositionSchema = z.enum(["bottom-right", "bottom-left"]);
export const aiModelSchema = z.enum(["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"]);
export const widgetFontFamilySchema = z.enum([
  "inter",
  "system",
  "roboto",
  "open-sans",
  "lato",
  "poppins",
  "merriweather",
  "georgia",
  "dm-sans",
]);

export type WidgetFontFamily = z.infer<typeof widgetFontFamilySchema>;

export const WIDGET_FONT_OPTIONS: { value: WidgetFontFamily; label: string }[] =
  [
    { value: "inter", label: "Inter" },
    { value: "system", label: "System UI" },
    { value: "roboto", label: "Roboto" },
    { value: "open-sans", label: "Open Sans" },
    { value: "lato", label: "Lato" },
    { value: "poppins", label: "Poppins" },
    { value: "merriweather", label: "Merriweather" },
    { value: "georgia", label: "Georgia" },
    { value: "dm-sans", label: "DM Sans" },
  ];

export const widgetCreateSchema = z.object({
  name: z.string().min(2).max(80),
  welcomeMessage: z.string().min(1).max(500),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: widgetPositionSchema,
  model: aiModelSchema,
});

export type WidgetCreateInput = z.infer<typeof widgetCreateSchema>;

const customSystemPromptSchema = z
  .string()
  .max(4000)
  .superRefine((value, ctx) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (trimmed.length < 10) {
      ctx.addIssue({
        code: "custom",
        message: "Custom system prompt must be at least 10 characters",
      });
    }
  });

export const widgetUpdateSchema = z.object({
  name: z.string().min(2).max(80),
  botName: z.string().min(1).max(40),
  botAvatarUrl: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  launcherIconUrl: z
    .union([z.string().url(), z.literal(""), z.null()])
    .optional(),
  botAvatarSize: z.number().int().min(24).max(72),
  launcherIconSize: z.number().int().min(16).max(44),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: widgetPositionSchema,
  welcomeMessage: z.string().min(1).max(500),
  placeholder: z.string().min(1).max(80),
  systemPrompt: customSystemPromptSchema,
  model: aiModelSchema,
  temperature: z.number().min(0).max(1),
  maxTokens: z.number().int().min(256).max(2048),
  businessContext: z.string().max(8000),
  ragEnabled: z.boolean(),
  ragTopK: z.number().int().min(1).max(12),
  allowedOrigins: z.array(z.string()),
  isActive: z.boolean(),
  fontFamily: widgetFontFamilySchema,
  customCss: z.string().superRefine((value, ctx) => {
    const issues = validateWidgetCustomCss(value);
    if (issues[0]) {
      ctx.addIssue({ code: "custom", message: issues[0].message });
    }
  }),
});

export const WIDGET_CSS_SELECTORS = [
  { id: "#sai-widget-root", desc: "Widget root (position, spacing)" },
  { id: "#sai-widget-launcher", desc: "Floating launcher button" },
  { id: "#sai-widget-panel", desc: "Chat panel container" },
  { id: "#sai-screen-home", desc: "Home screen" },
  { id: "#sai-home-hero", desc: "Home header area" },
  { id: "#sai-home-greeting", desc: "Home greeting line" },
  { id: "#sai-home-title", desc: "Home title" },
  { id: "#sai-home-action-card", desc: "“Send us a message” card" },
  { id: "#sai-home-promo", desc: "Promo card block" },
  { id: "#sai-screen-messages", desc: "Messages list screen" },
  { id: "#sai-messages-list", desc: "Conversation list" },
  { id: "#sai-screen-chat", desc: "Chat screen" },
  { id: "#sai-chat-header", desc: "Chat header bar" },
  { id: "#sai-chat-messages", desc: "Message thread" },
  { id: "#sai-chat-composer", desc: "Composer area" },
  { id: "#sai-composer-input", desc: "Message input" },
  { id: "#sai-composer-send", desc: "Send button" },
  { class: ".sai-message-row--user", desc: "User message row" },
  { class: ".sai-message-row--bot", desc: "Bot message row" },
  { class: ".msg", desc: "Message bubble text" },
  { class: ".sai-message-bubble", desc: "Message bubble (alias)" },
  { class: ".sai-bubble", desc: "Launcher (class alias)" },
  { class: ".sai-panel", desc: "Panel (class alias)" },
] as const;

export type WidgetUpdateInput = z.infer<typeof widgetUpdateSchema>;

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
