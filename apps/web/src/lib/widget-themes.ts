export type WidgetTheme = {
  id: string;
  name: string;
  description: string;
  preview: [string, string];
  css: string;
};

export const WIDGET_THEMES: WidgetTheme[] = [
  {
    id: "midnight-pro",
    name: "Midnight Pro",
    description: "Dark panel, crisp contrast, premium support desk feel.",
    preview: ["#0f172a", "#6366f1"],
    css: `:host {
  --sai-bg: #0b1120;
  --sai-surface: #111827;
  --sai-fg: #f8fafc;
  --sai-fg-muted: #94a3b8;
  --sai-border: rgba(148, 163, 184, 0.14);
  --sai-bubble-bot: #1e293b;
  --sai-brand-dark: #818cf8;
  --sai-brand-soft: rgba(129, 140, 248, 0.16);
  --sai-home-gradient: linear-gradient(160deg, #1e1b4b 0%, #0f172a 55%, #020617 100%);
  --sai-shadow: 0 32px 64px -20px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(148, 163, 184, 0.08);
  --sai-radius-xl: 22px;
}

#sai-widget-launcher {
  box-shadow:
    0 20px 40px -12px rgba(99, 102, 241, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
}

#sai-widget-panel {
  border-color: rgba(129, 140, 248, 0.2);
}

#sai-home-action-card,
#sai-home-promo {
  background: rgba(30, 41, 59, 0.85);
  border-color: rgba(148, 163, 184, 0.12);
}

#sai-composer-input {
  color: #f8fafc;
}

.sai-message-row--user .msg {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
}`,
  },
  {
    id: "ocean-breeze",
    name: "Ocean Breeze",
    description: "Cool aqua tones with airy gradients and soft bubbles.",
    preview: ["#0ea5e9", "#ecfeff"],
    css: `:host {
  --sai-bg: #f0fdfa;
  --sai-surface: #ffffff;
  --sai-fg: #0f172a;
  --sai-fg-muted: #64748b;
  --sai-border: rgba(14, 165, 233, 0.12);
  --sai-bubble-bot: #ecfeff;
  --sai-brand-dark: #0284c7;
  --sai-brand-soft: rgba(14, 165, 233, 0.14);
  --sai-home-gradient: linear-gradient(145deg, #cffafe 0%, #a5f3fc 38%, #f0fdfa 100%);
  --sai-radius-xl: 26px;
  --sai-radius-lg: 18px;
}

#sai-widget-launcher {
  background: linear-gradient(135deg, #0284c7 0%, #06b6d4 100%);
}

#sai-home-action-card:hover,
#sai-home-promo {
  border-color: rgba(14, 165, 233, 0.28);
}

#sai-chat-composer .composer-box {
  border-color: rgba(2, 132, 199, 0.35);
  background: #f8fdff;
}

.sai-message-row--bot .msg {
  background: #ecfeff;
  border-color: rgba(14, 165, 233, 0.18);
}

.sai-message-row--user .msg {
  background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
}`,
  },
  {
    id: "sunset-glow",
    name: "Sunset Glow",
    description: "Warm coral and amber gradients with inviting energy.",
    preview: ["#f97316", "#fff7ed"],
    css: `:host {
  --sai-bg: #fff7ed;
  --sai-surface: #ffffff;
  --sai-fg: #431407;
  --sai-fg-muted: #9a3412;
  --sai-border: rgba(249, 115, 22, 0.14);
  --sai-bubble-bot: #ffedd5;
  --sai-brand-dark: #ea580c;
  --sai-brand-soft: rgba(251, 146, 60, 0.18);
  --sai-home-gradient: linear-gradient(150deg, #fed7aa 0%, #fdba74 42%, #fff7ed 100%);
  --sai-radius-xl: 30px;
}

#sai-widget-launcher {
  background: linear-gradient(135deg, #ea580c 0%, #f97316 55%, #fb923c 100%);
}

#sai-home-hero {
  border-radius: 0 0 28px 28px;
}

#sai-home-action-card {
  box-shadow: 0 10px 28px rgba(234, 88, 12, 0.08);
}

.sai-message-row--user .msg {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  box-shadow: 0 8px 20px rgba(234, 88, 12, 0.25);
}`,
  },
  {
    id: "forest-calm",
    name: "Forest Calm",
    description: "Natural greens, grounded surfaces, relaxed conversation UI.",
    preview: ["#059669", "#ecfdf5"],
    css: `:host {
  --sai-bg: #ecfdf5;
  --sai-surface: #ffffff;
  --sai-fg: #064e3b;
  --sai-fg-muted: #047857;
  --sai-border: rgba(5, 150, 105, 0.12);
  --sai-bubble-bot: #d1fae5;
  --sai-brand-dark: #059669;
  --sai-brand-soft: rgba(16, 185, 129, 0.16);
  --sai-home-gradient: linear-gradient(145deg, #bbf7d0 0%, #6ee7b7 35%, #ecfdf5 100%);
  --sai-radius-md: 16px;
}

#sai-widget-launcher {
  background: linear-gradient(135deg, #047857 0%, #10b981 100%);
}

#sai-home-action-card,
#sai-home-promo {
  border-color: rgba(5, 150, 105, 0.16);
}

#sai-composer-send:not(:disabled) {
  background: #059669;
}

.sai-message-row--bot .msg {
  background: #ecfdf5;
  border-color: rgba(5, 150, 105, 0.2);
}`,
  },
  {
    id: "neon-pulse",
    name: "Neon Pulse",
    description: "Dark canvas with electric magenta accents and glow.",
    preview: ["#09090b", "#d946ef"],
    css: `:host {
  --sai-bg: #09090b;
  --sai-surface: #18181b;
  --sai-fg: #fafafa;
  --sai-fg-muted: #a1a1aa;
  --sai-border: rgba(217, 70, 239, 0.22);
  --sai-bubble-bot: #27272a;
  --sai-brand-dark: #d946ef;
  --sai-brand-soft: rgba(217, 70, 239, 0.14);
  --sai-home-gradient: linear-gradient(160deg, #3b0764 0%, #18181b 50%, #09090b 100%);
  --sai-shadow: 0 28px 60px -18px rgba(217, 70, 239, 0.35);
}

#sai-widget-launcher {
  background: linear-gradient(135deg, #a21caf 0%, #d946ef 100%);
  box-shadow: 0 0 32px rgba(217, 70, 239, 0.45);
}

#sai-widget-panel {
  border-color: rgba(217, 70, 239, 0.28);
}

#sai-chat-composer .composer-box {
  border-color: rgba(217, 70, 239, 0.45);
}

.sai-message-row--user .msg {
  background: linear-gradient(135deg, #c026d3 0%, #d946ef 100%);
  box-shadow: 0 0 18px rgba(217, 70, 239, 0.35);
}`,
  },
  {
    id: "minimal-mono",
    name: "Minimal Mono",
    description: "Sharp black-and-white layout with tight geometry.",
    preview: ["#171717", "#fafafa"],
    css: `:host {
  --sai-bg: #fafafa;
  --sai-surface: #ffffff;
  --sai-fg: #171717;
  --sai-fg-muted: #737373;
  --sai-border: rgba(23, 23, 23, 0.12);
  --sai-bubble-bot: #f5f5f5;
  --sai-brand-dark: #171717;
  --sai-brand-soft: rgba(23, 23, 23, 0.06);
  --sai-home-gradient: linear-gradient(180deg, #f5f5f5 0%, #ffffff 100%);
  --sai-radius-xl: 12px;
  --sai-radius-lg: 10px;
  --sai-radius-md: 8px;
  --sai-radius-sm: 6px;
  --sai-shadow: 0 24px 48px -24px rgba(0, 0, 0, 0.28);
}

#sai-widget-launcher {
  background: #171717;
  border-radius: 12px;
  box-shadow: none;
}

#sai-widget-panel {
  border-radius: 12px;
}

#sai-home-action-card,
.sai-message-row--bot .msg {
  border-radius: 8px;
}

.sai-message-row--user .msg {
  background: #171717;
  border-radius: 8px;
  box-shadow: none;
}`,
  },
  {
    id: "soft-lavender",
    name: "Soft Lavender",
    description: "Pastel purple SaaS aesthetic with gentle depth.",
    preview: ["#8b5cf6", "#faf5ff"],
    css: `:host {
  --sai-bg: #faf5ff;
  --sai-surface: #ffffff;
  --sai-fg: #3b0764;
  --sai-fg-muted: #7e22ce;
  --sai-border: rgba(139, 92, 246, 0.14);
  --sai-bubble-bot: #f3e8ff;
  --sai-brand-dark: #7c3aed;
  --sai-brand-soft: rgba(167, 139, 250, 0.2);
  --sai-home-gradient: linear-gradient(145deg, #ede9fe 0%, #ddd6fe 40%, #faf5ff 100%);
  --sai-radius-xl: 28px;
}

#sai-widget-launcher {
  background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%);
}

#sai-home-title {
  color: #581c87;
}

#sai-home-action-card:hover {
  border-color: rgba(124, 58, 237, 0.3);
  box-shadow: 0 14px 32px rgba(124, 58, 237, 0.1);
}

.sai-message-row--user .msg {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}`,
  },
  {
    id: "corporate-slate",
    name: "Corporate Slate",
    description: "Trustworthy navy and slate palette for enterprise brands.",
    preview: ["#1e293b", "#e2e8f0"],
    css: `:host {
  --sai-bg: #f8fafc;
  --sai-surface: #ffffff;
  --sai-fg: #0f172a;
  --sai-fg-muted: #475569;
  --sai-border: rgba(51, 65, 85, 0.1);
  --sai-bubble-bot: #e2e8f0;
  --sai-brand-dark: #1e293b;
  --sai-brand-soft: rgba(51, 65, 85, 0.08);
  --sai-home-gradient: linear-gradient(160deg, #e2e8f0 0%, #f1f5f9 55%, #ffffff 100%);
  --sai-radius-xl: 20px;
}

#sai-widget-launcher {
  background: linear-gradient(135deg, #0f172a 0%, #334155 100%);
}

#sai-chat-header {
  background: #1e293b;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

#sai-chat-title,
#sai-chat-subtitle,
#sai-chat-back {
  color: #f8fafc;
}

.sai-message-row--user .msg {
  background: #1e293b;
}`,
  },
  {
    id: "glass-aurora",
    name: "Glass Aurora",
    description: "Frosted glass surfaces with aurora-inspired color washes.",
    preview: ["#312e81", "#67e8f9"],
    css: `:host {
  --sai-bg: rgba(248, 250, 252, 0.72);
  --sai-surface: rgba(255, 255, 255, 0.62);
  --sai-fg: #0f172a;
  --sai-fg-muted: #475569;
  --sai-border: rgba(255, 255, 255, 0.45);
  --sai-bubble-bot: rgba(255, 255, 255, 0.55);
  --sai-brand-dark: #4f46e5;
  --sai-brand-soft: rgba(103, 232, 249, 0.22);
  --sai-home-gradient: linear-gradient(135deg, rgba(103, 232, 249, 0.45) 0%, rgba(167, 139, 250, 0.35) 50%, rgba(255, 255, 255, 0.2) 100%);
  --sai-shadow: 0 28px 60px -20px rgba(79, 70, 229, 0.28);
}

#sai-widget-panel {
  backdrop-filter: blur(18px);
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.55);
}

#sai-home-hero,
#sai-home-action-card,
#sai-home-promo,
#sai-chat-composer {
  backdrop-filter: blur(12px);
}

#sai-home-action-card,
#sai-home-promo {
  background: rgba(255, 255, 255, 0.5);
}

.sai-message-row--bot .msg {
  backdrop-filter: blur(8px);
  background: rgba(255, 255, 255, 0.72);
}`,
  },
  {
    id: "retro-terminal",
    name: "Retro Terminal",
    description: "Monospace hacker aesthetic with phosphor green highlights.",
    preview: ["#052e16", "#22c55e"],
    css: `:host {
  --sai-bg: #052e16;
  --sai-surface: #064e3b;
  --sai-fg: #bbf7d0;
  --sai-fg-muted: #4ade80;
  --sai-border: rgba(34, 197, 94, 0.25);
  --sai-bubble-bot: #065f46;
  --sai-brand-dark: #22c55e;
  --sai-brand-soft: rgba(34, 197, 94, 0.12);
  --sai-home-gradient: linear-gradient(180deg, #064e3b 0%, #052e16 100%);
  --sai-font: ui-monospace, "Cascadia Code", "SF Mono", Menlo, monospace;
  --sai-radius-xl: 8px;
  --sai-radius-lg: 6px;
  --sai-radius-md: 4px;
  --sai-radius-sm: 4px;
}

#sai-widget-launcher {
  background: #14532d;
  border-radius: 8px;
  box-shadow: 0 0 24px rgba(34, 197, 94, 0.35);
}

#sai-widget-panel {
  border: 1px solid rgba(34, 197, 94, 0.35);
  box-shadow: 0 0 40px rgba(34, 197, 94, 0.12);
}

#sai-composer-input,
#sai-home-title,
#sai-home-greeting {
  letter-spacing: 0.02em;
}

.sai-message-row--user .msg {
  background: #15803d;
  color: #ecfdf5;
  border: 1px solid rgba(34, 197, 94, 0.45);
}`,
  },
];

export function findWidgetThemeByCss(css: string): WidgetTheme | undefined {
  const normalized = css.trim();
  if (!normalized) {
    return undefined;
  }

  return WIDGET_THEMES.find((theme) => theme.css.trim() === normalized);
}
