export function buildStyles(brandColor: string): string {
  return `
:host {
  --sai-brand: ${brandColor};
  --sai-brand-contrast: ${pickContrast(brandColor)};
  --sai-bg: #ffffff;
  --sai-fg: #0f172a;
  --sai-fg-muted: #64748b;
  --sai-border: #e2e8f0;
  --sai-bubble-bot: #f1f5f9;
  --sai-shadow: 0 24px 64px -12px rgba(15, 23, 42, 0.25), 0 0 1px rgba(15, 23, 42, 0.06);
  --sai-radius: 16px;
  --sai-radius-msg: 14px;
  --sai-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  all: initial;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  -webkit-font-smoothing: antialiased;
}

@media (prefers-color-scheme: dark) {
  :host {
    --sai-bg: #0b1220;
    --sai-fg: #f1f5f9;
    --sai-fg-muted: #94a3b8;
    --sai-border: #1e293b;
    --sai-bubble-bot: #1e293b;
    --sai-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.55), 0 0 1px rgba(0, 0, 0, 0.6);
  }
}

* { box-sizing: border-box; font-family: var(--sai-font); }

.root {
  position: fixed;
  z-index: 2147483000;
  bottom: max(16px, env(safe-area-inset-bottom));
}
.root[data-position="bottom-right"] { right: max(16px, env(safe-area-inset-right)); left: auto; }
.root[data-position="bottom-left"]  { left:  max(16px, env(safe-area-inset-left));  right: auto; }

/* Bubble */
.bubble {
  width: 56px;
  height: 56px;
  border-radius: 9999px;
  background: var(--sai-brand);
  color: var(--sai-brand-contrast);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  cursor: pointer;
  box-shadow: 0 12px 28px -8px rgba(15, 23, 42, 0.35), 0 4px 12px -4px rgba(15, 23, 42, 0.2);
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease;
  position: relative;
}
.bubble:hover { transform: scale(1.06); }
.bubble:active { transform: scale(0.96); }
.bubble:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--sai-brand) 50%, transparent);
  outline-offset: 3px;
}
.bubble svg { width: 26px; height: 26px; }
.bubble .icon-open  { transition: transform 200ms ease, opacity 150ms ease; }
.bubble .icon-close { position: absolute; transition: transform 200ms ease, opacity 150ms ease; opacity: 0; transform: rotate(-45deg) scale(0.6); }
.root[data-open="true"] .icon-open  { opacity: 0; transform: rotate(45deg) scale(0.6); }
.root[data-open="true"] .icon-close { opacity: 1; transform: rotate(0) scale(1); }

.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9999px;
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  display: none;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--sai-bg);
}
.root[data-unread="true"] .badge { display: inline-flex; }

/* Panel */
.panel {
  position: absolute;
  bottom: 72px;
  width: min(380px, calc(100vw - 24px));
  max-height: min(640px, calc(100vh - 96px));
  background: var(--sai-bg);
  border-radius: var(--sai-radius);
  box-shadow: var(--sai-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  transform: translateY(12px) scale(0.97);
  transform-origin: bottom right;
  pointer-events: none;
  transition: opacity 200ms ease, transform 200ms cubic-bezier(0.34, 1.32, 0.64, 1);
  border: 1px solid var(--sai-border);
}
.root[data-position="bottom-right"] .panel { right: 0; left: auto; transform-origin: bottom right; }
.root[data-position="bottom-left"]  .panel { left: 0; right: auto; transform-origin: bottom left;  }
.root[data-open="true"] .panel {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

/* Header */
.header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: var(--sai-brand);
  color: var(--sai-brand-contrast);
}
.header .avatar {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.15);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.header .avatar img { width: 100%; height: 100%; object-fit: cover; }
.header .title { font-weight: 600; font-size: 15px; line-height: 1.2; }
.header .subtitle {
  font-size: 12px;
  opacity: 0.85;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}
.header .dot {
  width: 8px; height: 8px; border-radius: 9999px;
  background: #4ade80;
  box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.6);
  animation: sai-pulse 2s infinite;
}
@keyframes sai-pulse {
  0%   { box-shadow: 0 0 0 0   rgba(74, 222, 128, 0.6); }
  70%  { box-shadow: 0 0 0 8px rgba(74, 222, 128, 0);   }
  100% { box-shadow: 0 0 0 0   rgba(74, 222, 128, 0);   }
}
.header .meta { flex: 1; min-width: 0; }
.header .close {
  background: transparent;
  border: 0;
  color: var(--sai-brand-contrast);
  cursor: pointer;
  padding: 4px;
  border-radius: 8px;
  opacity: 0.85;
  display: inline-flex;
}
.header .close:hover { opacity: 1; background: rgba(255, 255, 255, 0.1); }

/* Messages */
.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  scroll-behavior: smooth;
}
.messages::-webkit-scrollbar { width: 8px; }
.messages::-webkit-scrollbar-thumb { background: var(--sai-border); border-radius: 999px; }

.row { display: flex; gap: 8px; align-items: flex-end; }
.row.user { justify-content: flex-end; }
.row .av {
  width: 26px; height: 26px; border-radius: 9999px;
  background: var(--sai-bubble-bot);
  display: inline-flex; align-items: center; justify-content: center;
  overflow: hidden; flex-shrink: 0;
  color: var(--sai-fg-muted);
}
.row .av img { width: 100%; height: 100%; object-fit: cover; }
.row.user .av { display: none; }

.msg {
  max-width: 78%;
  padding: 9px 13px;
  border-radius: var(--sai-radius-msg);
  font-size: 14px;
  line-height: 1.45;
  word-break: break-word;
  white-space: pre-wrap;
  animation: sai-msg-in 220ms cubic-bezier(0.34, 1.32, 0.64, 1);
}
@keyframes sai-msg-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0);   }
}
.row.bot  .msg { background: var(--sai-bubble-bot); color: var(--sai-fg); border-bottom-left-radius: 4px; }
.row.user .msg { background: var(--sai-brand); color: var(--sai-brand-contrast); border-bottom-right-radius: 4px; }
.msg a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.msg code {
  background: rgba(15, 23, 42, 0.08);
  padding: 1px 5px;
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
}
.row.user .msg code { background: rgba(255, 255, 255, 0.22); }

.attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}
.attachments img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 10px;
  object-fit: cover;
  cursor: pointer;
}
.file-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.06);
  font-size: 12px;
  text-decoration: none;
  color: inherit;
}
.row.user .file-card { background: rgba(255, 255, 255, 0.15); }
.file-card:hover { text-decoration: underline; }

.pending {
  display: none;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 12px 8px;
}
.pending[data-visible="true"] { display: flex; }
.pending-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 4px 8px 4px 10px;
  border-radius: 9999px;
  background: var(--sai-bubble-bot);
  font-size: 11px;
  color: var(--sai-fg-muted);
}
.pending-chip button {
  border: 0;
  background: transparent;
  color: var(--sai-fg-muted);
  cursor: pointer;
  padding: 0;
  line-height: 1;
  font-size: 14px;
}
.pending-chip button:hover { color: var(--sai-fg); }

.typing {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  background: var(--sai-bubble-bot);
  color: var(--sai-fg-muted);
  border-radius: var(--sai-radius-msg);
  border-bottom-left-radius: 4px;
}
.typing span {
  width: 6px; height: 6px; border-radius: 9999px;
  background: currentColor;
  opacity: 0.4;
  animation: sai-dot 1.2s infinite;
}
.typing span:nth-child(2) { animation-delay: 0.15s; }
.typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes sai-dot {
  0%, 60%, 100% { transform: translateY(0);   opacity: 0.35; }
  30%           { transform: translateY(-3px); opacity: 1;    }
}

.error {
  margin: 0 14px 8px;
  padding: 8px 12px;
  background: color-mix(in srgb, #ef4444 12%, transparent);
  color: #b91c1c;
  border: 1px solid color-mix(in srgb, #ef4444 30%, transparent);
  border-radius: 10px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.error button {
  background: transparent;
  border: 0;
  color: #b91c1c;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
}
.error button:hover { background: rgba(185, 28, 28, 0.1); }

/* Form */
.form {
  padding: 10px 12px 12px;
  border-top: 1px solid var(--sai-border);
  background: var(--sai-bg);
  display: flex;
  gap: 6px;
  align-items: flex-end;
}
.attach {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid var(--sai-border);
  background: var(--sai-bg);
  color: var(--sai-fg-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: color 150ms ease, border-color 150ms ease;
}
.attach:hover:not(:disabled) {
  color: var(--sai-brand);
  border-color: var(--sai-brand);
}
.attach:disabled { opacity: 0.45; cursor: not-allowed; }
.attach svg { width: 18px; height: 18px; }
.file-input { display: none; }
.input-wrap {
  flex: 1;
  background: var(--sai-bubble-bot);
  border: 1px solid transparent;
  border-radius: 12px;
  padding: 8px 12px;
  transition: border-color 150ms ease, background 150ms ease;
}
.input-wrap:focus-within {
  border-color: var(--sai-brand);
  background: var(--sai-bg);
}
.input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14px;
  line-height: 1.45;
  resize: none;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  max-height: 120px;
  overflow-y: auto;
  padding: 2px 0;
}
.input::placeholder { color: var(--sai-fg-muted); }
.send {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 0;
  background: var(--sai-brand);
  color: var(--sai-brand-contrast);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 120ms ease, opacity 120ms ease;
  flex-shrink: 0;
}
.send:hover:not(:disabled) { transform: translateY(-1px); }
.send:disabled { opacity: 0.45; cursor: not-allowed; }
.send svg { width: 18px; height: 18px; }

.footer {
  text-align: center;
  font-size: 11px;
  color: var(--sai-fg-muted);
  padding: 0 0 10px;
}
.footer a { color: inherit; text-decoration: none; }
.footer a:hover { color: var(--sai-fg); }

/* Mobile full-screen */
@media (max-width: 520px) {
  .root { right: 12px !important; left: 12px !important; bottom: 12px; }
  .root[data-open="true"] .panel {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
    border: 0;
    transform: none;
  }
  .root[data-open="true"] .bubble { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
}
`;
}

function pickContrast(hex: string): string {
  const m = /^#?([0-9a-f]{3,8})$/i.exec(hex.trim());
  if (!m) return "#ffffff";
  let h = m[1] ?? "";
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length < 6) return "#ffffff";
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#0f172a" : "#ffffff";
}
