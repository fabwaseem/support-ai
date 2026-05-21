import { DEFAULT_SYSTEM_PROMPT } from "@/lib/schemas/widget";
import type { Widget } from "@/types";

const DEFAULT_WELCOME = "Hi 👋 How can I help you today?";
const DEFAULT_BRAND = "#0F172A";
const DEFAULT_BOT = "Assistant";

export function isWidgetCustomized(widget: Widget): boolean {
  return (
    widget.brandColor !== DEFAULT_BRAND ||
    widget.welcomeMessage !== DEFAULT_WELCOME ||
    widget.botName !== DEFAULT_BOT ||
    widget.systemPrompt.trim() !== DEFAULT_SYSTEM_PROMPT.trim() ||
    Boolean(widget.customCss?.trim()) ||
    Boolean(widget.botAvatarUrl)
  );
}

export function isWidgetInstallVerified(widget: Widget): boolean {
  return Boolean(widget.installVerifiedAt);
}

export function getOnboardingProgress(widget: Widget): {
  completed: number;
  total: number;
} {
  const steps = [
    isWidgetCustomized(widget),
    isWidgetInstallVerified(widget),
    widget.isActive,
  ];
  return {
    completed: steps.filter(Boolean).length,
    total: steps.length,
  };
}
