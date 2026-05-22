export function buildStyles(
  brandColor: string,
  fontFamilyStack = '"Inter", ui-sans-serif, system-ui, sans-serif',
  sizes: { botAvatarSize?: number; launcherIconSize?: number } = {},
): string {
  const botAvatarSize = sizes.botAvatarSize ?? 42;
  const launcherIconSize = sizes.launcherIconSize ?? 28;
  const botAvatarSm = Math.max(20, Math.round(botAvatarSize * 0.71));
  const convAvatarSize = Math.max(28, Math.round(botAvatarSize * 1.14));
  const brandDark = mixHex(brandColor, "#0c1222", 0.78);
  const brandSoft = mixHex(brandColor, "#f0fdf9", 0.22);
  const homeGradient = `linear-gradient(145deg, color-mix(in srgb, ${brandColor} 22%, #f7fee7) 0%, color-mix(in srgb, ${brandColor} 38%, #ecfccb) 42%, #fafaf9 100%)`;

  return `
:host {
  --sai-brand: ${brandColor};
  --sai-brand-dark: ${brandDark};
  --sai-brand-soft: ${brandSoft};
  --sai-home-gradient: ${homeGradient};
  --sai-bg: #fafafa;
  --sai-surface: #ffffff;
  --sai-fg: #0c1222;
  --sai-fg-muted: #64748b;
  --sai-border: rgba(15, 23, 42, 0.08);
  --sai-bubble-bot: #f1f5f9;
  --sai-shadow: 0 32px 64px -16px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(15, 23, 42, 0.04);
  --sai-radius-xl: 28px;
  --sai-radius-lg: 20px;
  --sai-radius-md: 14px;
  --sai-radius-sm: 10px;
  --sai-font: ${fontFamilyStack};
  --sai-bot-avatar-size: ${botAvatarSize}px;
  --sai-bot-avatar-sm: ${botAvatarSm}px;
  --sai-conv-avatar-size: ${convAvatarSize}px;
  --sai-launcher-icon-size: ${launcherIconSize}px;
  all: initial;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  -webkit-font-smoothing: antialiased;
}

* { box-sizing: border-box; font-family: var(--sai-font); }

.phosphor {
  display: block;
  flex-shrink: 0;
  fill: currentColor;
}

.root {
  position: fixed;
  z-index: 2147483000;
  bottom: max(20px, env(safe-area-inset-bottom));
}
.root[data-position="bottom-right"] { right: max(20px, env(safe-area-inset-right)); left: auto; }
.root[data-position="bottom-left"]  { left:  max(20px, env(safe-area-inset-left));  right: auto; }

.bubble {
  width: 60px;
  height: 60px;
  border-radius: 9999px;
  background: linear-gradient(135deg, var(--sai-brand-dark) 0%, color-mix(in srgb, var(--sai-brand) 70%, #000) 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  cursor: pointer;
  box-shadow:
    0 20px 40px -12px color-mix(in srgb, var(--sai-brand-dark) 55%, transparent),
    0 0 0 1px rgba(255,255,255,0.12) inset;
  transition: transform 200ms cubic-bezier(0.34, 1.4, 0.64, 1), box-shadow 200ms ease;
  position: relative;
}
.bubble:hover {
  transform: scale(1.06) translateY(-2px);
  box-shadow:
    0 28px 48px -12px color-mix(in srgb, var(--sai-brand-dark) 50%, transparent),
    0 0 0 1px rgba(255,255,255,0.15) inset;
}
.bubble:active { transform: scale(0.96); }
.bubble .i { display: flex; color: #fff; }
.bubble .icon-open,
.bubble .icon-close {
  position: absolute;
  display: flex;
  transition: opacity 180ms ease, transform 200ms cubic-bezier(0.34, 1.4, 0.64, 1);
}
.bubble .launcher-icon {
  width: var(--sai-launcher-icon-size);
  height: var(--sai-launcher-icon-size);
  object-fit: contain;
  display: block;
}
.bubble .icon-close { opacity: 0; transform: scale(0.5) rotate(-90deg); }
.root[data-open="true"] .icon-open  { opacity: 0; transform: scale(0.5) rotate(90deg); }
.root[data-open="true"] .icon-close { opacity: 1; transform: scale(1) rotate(0); }

.badge {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 9999px;
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: none;
  align-items: center;
  justify-content: center;
  border: 2.5px solid #fff;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.45);
}
.root[data-unread="true"] .badge { display: inline-flex; }

.panel {
  position: absolute;
  bottom: 76px;
  width: min(400px, calc(100vw - 32px));
  height: min(min(720px, 82vh), calc(100vh - 100px));
  max-height: min(720px, calc(100vh - 100px));
  background: var(--sai-surface);
  border-radius: var(--sai-radius-xl);
  box-shadow: var(--sai-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  transform: translateY(16px) scale(0.96);
  pointer-events: none;
  transition:
    opacity 220ms ease,
    transform 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    width 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    top 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    bottom 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    left 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    right 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    height 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    max-height 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    border-radius 280ms ease;
  border: 1px solid var(--sai-border);
}
.root[data-position="bottom-right"] .panel { right: 0; transform-origin: bottom right; }
.root[data-position="bottom-left"]  .panel { left: 0;  transform-origin: bottom left;  }
.root[data-open="true"] .panel {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

.root[data-open="true"] .panel[data-expanded="true"] {
  width: min(720px, calc(100vw - 64px));
  height: calc(
    100vh - 48px - 76px - max(20px, env(safe-area-inset-bottom))
  );
  max-height: calc(
    100vh - 48px - 76px - max(20px, env(safe-area-inset-bottom))
  );
}

.shell {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--sai-bg);
}

.screen {
  display: none;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.shell[data-screen="home"] .screen[data-view="home"],
.shell[data-screen="messages"] .screen[data-view="messages"],
.shell[data-screen="chat"] .screen[data-view="chat"] {
  display: flex;
}

/* Home */
.home-hero {
  background: var(--sai-home-gradient);
  padding: 24px 22px 32px;
  border-radius: 0 0 var(--sai-radius-lg) var(--sai-radius-lg);
  flex-shrink: 0;
}
.home-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}
.home-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.home-logo {
  width: var(--sai-bot-avatar-size);
  height: var(--sai-bot-avatar-size);
  border-radius: var(--sai-radius-md);
  background: var(--sai-surface);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
  color: var(--sai-brand-dark);
}
.home-logo img { width: 100%; height: 100%; object-fit: cover; }
.home-name {
  font-weight: 700;
  font-size: 18px;
  letter-spacing: -0.02em;
  color: var(--sai-fg);
}
.icon-btn {
  width: 40px;
  height: 40px;
  border: 0;
  background: rgba(255,255,255,0.55);
  backdrop-filter: blur(8px);
  color: var(--sai-fg);
  cursor: pointer;
  border-radius: var(--sai-radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 120ms ease, transform 120ms ease;
}
.icon-btn:hover {
  background: rgba(255,255,255,0.9);
  transform: scale(1.04);
}
.icon-btn .i { display: flex; }

.home-greeting {
  font-size: 15px;
  font-weight: 500;
  color: var(--sai-fg-muted);
  margin: 0 0 6px;
}
.home-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin: 0;
  color: var(--sai-fg);
}

.home-body {
  padding: 20px 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
}

.action-card {
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: var(--sai-radius-lg);
  padding: 18px 20px;
  cursor: pointer;
  text-align: left;
  width: 100%;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
}
.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  border-color: color-mix(in srgb, var(--sai-brand) 25%, transparent);
}
.action-card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.action-card h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.action-card p {
  margin: 0;
  font-size: 13px;
  color: var(--sai-fg-muted);
}
.action-card .chevron {
  width: 44px;
  height: 44px;
  border-radius: 9999px;
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.promo-card {
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: var(--sai-radius-lg);
  padding: 20px;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
}
.promo-card p {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--sai-fg-muted);
}
.btn-primary {
  width: 100%;
  border: 0;
  border-radius: 9999px;
  padding: 15px 22px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  background: var(--sai-brand-dark);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--sai-brand-dark) 35%, transparent);
  transition: transform 120ms ease, box-shadow 120ms ease, opacity 120ms ease;
}
.btn-primary:hover {
  opacity: 0.95;
  transform: translateY(-1px);
}
.btn-primary:active { transform: scale(0.98); }

/* Messages */
.screen-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 52px;
  background: var(--sai-surface);
  border-bottom: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.screen-header h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.screen-header .icon-btn {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--sai-bubble-bot);
}

.conv-list {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  background: var(--sai-bg);
}
.conv-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  border: 0;
  background: transparent;
  width: 100%;
  cursor: pointer;
  text-align: left;
  border-bottom: 1px solid var(--sai-border);
  transition: background 100ms ease;
}
.conv-item:hover { background: var(--sai-surface); }
.conv-av {
  width: var(--sai-conv-avatar-size);
  height: var(--sai-conv-avatar-size);
  border-radius: var(--sai-radius-md);
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.conv-av img { width: 100%; height: 100%; object-fit: cover; }
.conv-meta { flex: 1; min-width: 0; }
.conv-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 3px;
}
.conv-name {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.01em;
}
.conv-time { font-size: 12px; color: var(--sai-fg-muted); flex-shrink: 0; }
.conv-preview {
  font-size: 13px;
  color: var(--sai-fg-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.conv-empty {
  padding: 48px 28px;
  text-align: center;
  color: var(--sai-fg-muted);
  font-size: 14px;
  line-height: 1.55;
}

.messages-footer-cta {
  padding: 16px 20px 12px;
  background: var(--sai-surface);
  border-top: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.btn-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  border: 0;
  border-radius: 9999px;
  padding: 15px 24px;
  font-size: 15px;
  font-weight: 700;
  background: var(--sai-brand-dark);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--sai-brand-dark) 30%, transparent);
  transition: transform 120ms ease;
}
.btn-pill:hover { transform: translateY(-1px); }
.btn-pill .i { display: flex; }

/* Chat */
.chat-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 14px;
  background: var(--sai-surface);
  border-bottom: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.chat-header .back {
  width: 40px;
  height: 40px;
  border: 0;
  background: transparent;
  border-radius: var(--sai-radius-sm);
  cursor: pointer;
  color: var(--sai-fg);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 100ms ease;
}
.chat-header .back:hover { background: var(--sai-bubble-bot); }
.chat-header-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.chat-header-av {
  width: var(--sai-bot-avatar-size);
  height: var(--sai-bot-avatar-size);
  border-radius: var(--sai-radius-md);
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.chat-header-av img { width: 100%; height: 100%; object-fit: cover; }
.chat-header-title {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.01em;
  margin: 0;
}
.chat-header-sub {
  font-size: 12px;
  color: var(--sai-fg-muted);
  margin: 2px 0 0;
}
.chat-header-actions {
  display: flex;
  gap: 4px;
  align-items: center;
}
.header-menu-wrap {
  position: relative;
}
.header-menu-wrap .icon-btn[data-menu-open="true"] {
  background: var(--sai-bubble-bot);
}
.header-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 220px;
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: var(--sai-radius-md);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
  padding: 6px;
  z-index: 20;
  display: none;
  flex-direction: column;
}
.header-menu[data-open="true"] { display: flex; }
.header-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  border: 0;
  background: transparent;
  border-radius: var(--sai-radius-sm);
  padding: 11px 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--sai-fg);
  cursor: pointer;
  text-align: left;
  transition: background 100ms ease;
}
.header-menu-item:hover:not(:disabled) { background: var(--sai-bubble-bot); }
.header-menu-item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.header-menu-item .i {
  display: flex;
  color: var(--sai-fg-muted);
  flex-shrink: 0;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  scroll-behavior: smooth;
  background: var(--sai-bg);
}
.chat-hint {
  text-align: center;
  font-size: 13px;
  color: var(--sai-fg-muted);
  margin: 4px 0 12px;
  padding: 0 12px;
}

.row { display: flex; gap: 10px; align-items: flex-end; }
.row.user { justify-content: flex-end; }
.row .av {
  width: var(--sai-bot-avatar-sm);
  height: var(--sai-bot-avatar-sm);
  border-radius: var(--sai-radius-sm);
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.row .av img { width: 100%; height: 100%; object-fit: cover; }
.row.user .av { display: none; }

.msg {
  max-width: 84%;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
  white-space: pre-wrap;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.row.bot .msg {
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-bottom-left-radius: 6px;
}
.row.user .msg {
  background: var(--sai-brand-dark);
  color: #fff;
  border-bottom-right-radius: 6px;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--sai-brand-dark) 25%, transparent);
}

.attachments { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.attachments img {
  max-width: 100%;
  max-height: 200px;
  border-radius: var(--sai-radius-md);
  object-fit: cover;
  cursor: pointer;
}
.file-card {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: var(--sai-radius-sm);
  background: rgba(0,0,0,0.05);
  font-size: 12px;
  text-decoration: none;
  color: inherit;
}
.row.user .file-card { background: rgba(255,255,255,0.15); }

.typing {
  display: inline-flex;
  gap: 5px;
  padding: 14px 16px;
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: 18px;
  border-bottom-left-radius: 6px;
}
.typing span {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: var(--sai-fg-muted);
  opacity: 0.45;
  animation: sai-dot 1.2s infinite;
}
.typing span:nth-child(2) { animation-delay: 0.15s; }
.typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes sai-dot {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.35; }
  30% { transform: translateY(-4px); opacity: 1; }
}

.error {
  margin: 0 14px 8px;
  padding: 12px 14px;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: var(--sai-radius-md);
  font-size: 13px;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 1px solid #fecaca;
}
.error[data-visible="true"] { display: flex; }
.error button {
  border: 0;
  background: transparent;
  color: #b91c1c;
  font-weight: 700;
  cursor: pointer;
  font-size: 13px;
}

.composer {
  padding: 12px 14px 16px;
  background: var(--sai-surface);
  border-top: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.composer-box {
  border: 2px solid color-mix(in srgb, var(--sai-brand-dark) 85%, transparent);
  border-radius: var(--sai-radius-lg);
  background: var(--sai-surface);
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
}
.composer-input {
  width: 100%;
  border: 0;
  outline: 0;
  resize: none;
  padding: 14px 16px 8px;
  font-size: 15px;
  line-height: 1.45;
  min-height: 48px;
  max-height: 120px;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  background: transparent;
}
.composer-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 10px 10px;
}
.composer-tools { display: flex; gap: 2px; }
.tool-btn {
  width: 36px;
  height: 36px;
  border: 0;
  background: transparent;
  border-radius: var(--sai-radius-sm);
  cursor: pointer;
  color: var(--sai-fg-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 100ms ease, color 100ms ease;
}
.tool-btn:hover:not(:disabled) {
  background: var(--sai-bubble-bot);
  color: var(--sai-fg);
}
.tool-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.composer-send {
  width: 42px;
  height: 42px;
  border-radius: 9999px;
  border: 0;
  background: var(--sai-bubble-bot);
  color: var(--sai-fg-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 140ms ease;
}
.composer-send:not(:disabled) {
  background: var(--sai-brand-dark);
  color: #fff;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--sai-brand-dark) 35%, transparent);
}
.composer-send:not(:disabled):hover { transform: scale(1.05); }

.pending {
  display: none;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 14px 10px;
  background: var(--sai-bg);
}
.pending[data-visible="true"] { display: flex; }
.pending-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9999px;
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  font-size: 12px;
  color: var(--sai-fg-muted);
}
.pending-chip button {
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  color: var(--sai-fg-muted);
}

.tabbar {
  display: flex;
  padding: 8px 12px 12px;
  gap: 8px;
  background: var(--sai-surface);
  border-top: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.shell[data-screen="chat"] .tabbar { display: none; }
.tab-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  border: 0;
  border-radius: var(--sai-radius-md);
  background: transparent;
  cursor: pointer;
  color: var(--sai-fg-muted);
  font-size: 11px;
  font-weight: 500;
  transition: color 150ms ease;
}
.tab-btn .i { display: flex; color: inherit; }
.tab-btn[data-active="true"] {
  color: var(--sai-brand-dark);
  font-weight: 600;
}

.file-input { display: none; }

@media (max-width: 520px) {
  .root[data-open="true"] .panel {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
    bottom: 0;
  }
  .root[data-open="true"] .bubble { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
`;
}

function mixHex(a: string, b: string, weight: number): string {
  const parse = (hex: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return [12, 18, 34];
    const h = m[1]!;
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  };
  const c1 = parse(a);
  const c2 = parse(b);
  const w = Math.min(1, Math.max(0, weight));
  const mix = (i: number) =>
    Math.round(c1[i]! * (1 - w) + c2[i]! * w)
      .toString(16)
      .padStart(2, "0");
  return `#${mix(0)}${mix(1)}${mix(2)}`;
}
