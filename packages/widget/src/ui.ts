import {
  createConversation,
  downloadTranscript,
  fetchConfig,
  fetchConversation,
  initVisitorSession,
  listConversations,
  postMessage,
  uploadAttachment,
} from "./api";
import { applyIcons, fillIcon, icon } from "./icons";
import { renderInline } from "./markdown";
import { formatRelativeTime } from "./state";
import { sanitizeCustomCss } from "./custom-css";
import { fontStack, googleFontUrl, normalizeFontFamily } from "./fonts";
import { buildStyles } from "./styles";
import type {
  ChatMessage,
  ConversationSummary,
  MessageAttachment,
  Screen,
  WidgetConfig,
} from "./types";

const HOST_ID = "support-ai-widget-host";
const PREVIEW_HOST_ID = "support-ai-widget-preview-host";
const MAX_FILES = 3;
const ACCEPT =
  "image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type Refs = {
  root: HTMLDivElement;
  bubble: HTMLButtonElement;
  panel: HTMLDivElement;
  shell: HTMLDivElement;
  styleEl: HTMLStyleElement;
  convList: HTMLDivElement;
  chatMessages: HTMLDivElement;
  errorWrap: HTMLDivElement;
  errorText: HTMLSpanElement;
  pending: HTMLDivElement;
  fileInput: HTMLInputElement;
  input: HTMLTextAreaElement;
  sendBtn: HTMLButtonElement;
  attachBtn: HTMLButtonElement;
  badge: HTMLSpanElement;
  tabHome: HTMLButtonElement;
  tabMessages: HTMLButtonElement;
  homeName: HTMLSpanElement;
  homeLogo: HTMLDivElement;
  chatTitle: HTMLHeadingElement;
  chatSubtitle: HTMLParagraphElement;
  chatAvatar: HTMLDivElement;
  promoText: HTMLParagraphElement;
  menuWrap: HTMLDivElement;
  menuToggle: HTMLButtonElement;
  headerMenu: HTMLDivElement;
  menuExpand: HTMLButtonElement;
  menuExpandIcon: HTMLSpanElement;
  menuExpandLabel: HTMLSpanElement;
  menuDownload: HTMLButtonElement;
};

type PendingFile = { id: string; file: File };

export type MountOptions = {
  preview?: boolean;
  initialConfig?: WidgetConfig;
  startOpen?: boolean;
};

export type WidgetInstanceHandle = {
  updateConfig: (cfg: WidgetConfig) => void;
  destroy: () => void;
  setOpen: (open: boolean) => void;
};

export function mountPreview(config: WidgetConfig): WidgetInstanceHandle {
  document.getElementById(PREVIEW_HOST_ID)?.remove();

  const handle = mount(config.publicKey, {
    preview: true,
    initialConfig: config,
    startOpen: true,
  });
  if (!handle) {
    throw new Error("Failed to mount widget preview");
  }
  return handle;
}

export function mount(
  publicKey: string,
  options?: MountOptions,
): WidgetInstanceHandle | void {
  const preview = options?.preview ?? false;
  if (!preview && document.getElementById(HOST_ID)) return;

  const hostId = preview ? PREVIEW_HOST_ID : HOST_ID;

  const host = document.createElement("div");
  host.id = hostId;
  host.style.all = "initial";
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });

  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href =
    "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
  shadow.appendChild(fontLink);

  const styleEl = document.createElement("style");
  styleEl.id = "sai-base-styles";
  shadow.appendChild(styleEl);

  const customStyleEl = document.createElement("style");
  customStyleEl.id = "sai-custom-css";
  shadow.appendChild(customStyleEl);

  const refs = buildShell(shadow);
  applyIcons(shadow);
  styleEl.textContent = buildStyles("#0066FF");

  let visitorToken: string | null = null;

  let config: WidgetConfig | null = null;
  let screen: Screen = "home";
  let conversations: ConversationSummary[] = [];
  let activeConversationId: string | null = null;
  let chatBackScreen: Screen = "home";
  let sending = false;
  let unread = 0;
  let isAtBottom = true;
  let lastErrorRetry: (() => void) | null = null;
  let headerMenuOpen = false;
  let expandPreference = false;
  const pendingFiles: PendingFile[] = [];

  function closeHeaderMenu(): void {
    headerMenuOpen = false;
    refs.headerMenu.dataset.open = "false";
    refs.menuToggle.dataset.menuOpen = "false";
    refs.menuToggle.setAttribute("aria-expanded", "false");
  }

  function toggleHeaderMenu(event: Event): void {
    event.stopPropagation();
    headerMenuOpen = !headerMenuOpen;
    refs.headerMenu.dataset.open = headerMenuOpen ? "true" : "false";
    refs.menuToggle.dataset.menuOpen = headerMenuOpen ? "true" : "false";
    refs.menuToggle.setAttribute("aria-expanded", String(headerMenuOpen));
  }

  function syncExpandedVisual(): void {
    const active =
      expandPreference &&
      screen === "chat" &&
      refs.root.dataset.open === "true";
    refs.panel.dataset.expanded = active ? "true" : "false";
  }

  function setExpandPreference(expanded: boolean): void {
    expandPreference = expanded;
    refs.menuExpandLabel.textContent = expanded
      ? "Collapse window"
      : "Expand window";
    const iconName = expanded ? "arrows-in" : "arrows-out";
    refs.menuExpandIcon.setAttribute("data-icon", iconName);
    fillIcon(refs.menuExpandIcon, iconName, 18);
    syncExpandedVisual();
  }

  function updateMenuDownloadState(): void {
    refs.menuDownload.disabled = !activeConversationId;
  }

  async function handleDownloadTranscript(): Promise<void> {
    closeHeaderMenu();
    if (!activeConversationId) {
      showError("Start a conversation before downloading a transcript.");
      return;
    }
    clearError();
    try {
      if (!visitorToken) return;
      await downloadTranscript(publicKey, visitorToken, activeConversationId);
    } catch (err) {
      showError(
        friendlyError(err instanceof Error ? err.message : "REQUEST_FAILED"),
      );
    }
  }

  function setScreen(next: Screen): void {
    if (next !== "chat") closeHeaderMenu();
    screen = next;
    refs.shell.dataset.screen = next;
    refs.tabHome.dataset.active = next === "home" ? "true" : "false";
    refs.tabMessages.dataset.active = next === "messages" ? "true" : "false";
    if (next === "messages") void refreshConversations();
    syncExpandedVisual();
    if (next === "chat") {
      requestAnimationFrame(() => {
        refs.input.focus();
        scrollChat(true);
      });
    }
  }

  function setOpen(open: boolean): void {
    refs.root.dataset.open = open ? "true" : "false";
    if (!open) {
      closeHeaderMenu();
    }
    syncExpandedVisual();
    if (open) {
      unread = 0;
      updateBadge();
      if (!activeConversationId) setScreen("home");
    }
  }

  function toggle(): void {
    setOpen(refs.root.dataset.open !== "true");
  }

  function updateBadge(): void {
    refs.root.dataset.unread = unread > 0 ? "true" : "false";
    refs.badge.textContent = unread > 9 ? "9+" : String(unread);
  }

  function showError(message: string, retry?: () => void): void {
    refs.errorText.textContent = message;
    refs.errorWrap.dataset.visible = "true";
    lastErrorRetry = retry ?? null;
    const retryBtn = refs.errorWrap.querySelector(
      "[data-retry]",
    ) as HTMLButtonElement;
    retryBtn.style.display = retry ? "inline" : "none";
  }

  function clearError(): void {
    refs.errorWrap.dataset.visible = "false";
    lastErrorRetry = null;
  }

  function scrollChat(force = false): void {
    if (force || isAtBottom) {
      refs.chatMessages.scrollTop = refs.chatMessages.scrollHeight;
    }
  }

  function updateSendState(): void {
    const canSend =
      !sending &&
      (refs.input.value.trim().length > 0 || pendingFiles.length > 0);
    refs.sendBtn.disabled = !canSend;
    refs.attachBtn.disabled = sending || pendingFiles.length >= MAX_FILES;
  }

  function appendWelcomeToChat(): void {
    if (!config?.welcomeMessage) return;
    const hint = document.createElement("div");
    hint.className = "chat-hint sai-chat-hint";
    hint.id = "sai-chat-hint";
    hint.textContent = "Ask us anything, or share your feedback.";
    refs.chatMessages.appendChild(hint);
    renderMessage({
      id: "welcome",
      role: "assistant",
      content: config.welcomeMessage,
      createdAt: new Date().toISOString(),
    });
  }

  function syncWelcomeMessage(): void {
    if (!config) return;

    const welcomeRow = refs.chatMessages.querySelector(
      '[data-message-id="welcome"]',
    );
    if (welcomeRow) {
      if (!config.welcomeMessage) {
        welcomeRow.remove();
        return;
      }
      const msg = welcomeRow.querySelector(".msg");
      if (msg) msg.innerHTML = renderInline(config.welcomeMessage);
      return;
    }

    if (
      screen === "chat" &&
      !activeConversationId &&
      !sending &&
      config.welcomeMessage
    ) {
      appendWelcomeToChat();
    }
  }

  function applyTheme(cfg: WidgetConfig): void {
    const fontKey = normalizeFontFamily(cfg.fontFamily);
    const href = googleFontUrl(fontKey);
    if (href) fontLink.href = href;
    else fontLink.removeAttribute("href");
    styleEl.textContent = buildStyles(cfg.brandColor, fontStack(fontKey), {
      botAvatarSize: cfg.botAvatarSize,
      launcherIconSize: cfg.launcherIconSize,
    });
    customStyleEl.textContent = sanitizeCustomCss(cfg.customCss);
  }

  function applyLauncherIcon(cfg: WidgetConfig): void {
    const iconOpen = refs.bubble.querySelector(".icon-open") as HTMLSpanElement;
    iconOpen.replaceChildren();
    if (cfg.launcherIconUrl) {
      const img = document.createElement("img");
      img.src = cfg.launcherIconUrl;
      img.alt = "";
      img.className = "launcher-icon sai-launcher-icon";
      iconOpen.appendChild(img);
      return;
    }
    iconOpen.appendChild(icon("chat", cfg.launcherIconSize ?? 28));
  }

  function applyConfig(cfg: WidgetConfig): void {
    config = cfg;
    applyTheme(cfg);
    applyLauncherIcon(cfg);
    refs.root.dataset.position = cfg.position;
    refs.homeName.textContent = cfg.botName || cfg.companyName;
    refs.chatTitle.textContent = cfg.botName || "Support";
    refs.chatSubtitle.textContent = `The team can also help`;
    setAvatar(refs.homeLogo, cfg);
    setAvatar(refs.chatAvatar, cfg);
    refs.input.placeholder = cfg.placeholder || "Message…";
    refs.promoText.textContent = `Get answers from ${cfg.companyName} using your docs and catalog.`;
    syncWelcomeMessage();
  }

  function setAvatar(el: HTMLDivElement, cfg: WidgetConfig): void {
    el.replaceChildren();
    if (cfg.botAvatarUrl) {
      const img = document.createElement("img");
      img.src = cfg.botAvatarUrl;
      img.alt = "";
      el.appendChild(img);
    } else {
      el.appendChild(icon("bot", Math.max(16, Math.round((cfg.botAvatarSize ?? 42) * 0.52))));
    }
  }

  async function refreshConversations(): Promise<void> {
    if (!config || !visitorToken) return;
    try {
      conversations = await listConversations(publicKey, visitorToken);
      renderConversationList();
    } catch {
      conversations = [];
      renderConversationList();
    }
  }

  function renderConversationList(): void {
    refs.convList.innerHTML = "";
    if (conversations.length === 0) {
      const empty = document.createElement("div");
      empty.className = "conv-empty sai-conv-empty";
      empty.textContent = "No messages yet. Start a conversation below.";
      refs.convList.appendChild(empty);
      return;
    }
    for (const conv of conversations) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "conv-item sai-conv-item";
      btn.innerHTML = `
        <div class="conv-av"></div>
        <div class="conv-meta">
          <div class="conv-top">
            <span class="conv-name"></span>
            <span class="conv-time"></span>
          </div>
          <div class="conv-preview"></div>
        </div>
      `;
      const av = btn.querySelector(".conv-av") as HTMLDivElement;
      if (config) setAvatar(av, config);
      (btn.querySelector(".conv-name") as HTMLSpanElement).textContent =
        config?.botName ?? "Support";
      (btn.querySelector(".conv-time") as HTMLSpanElement).textContent =
        formatRelativeTime(conv.lastMessageAt);
      (btn.querySelector(".conv-preview") as HTMLDivElement).textContent =
        conv.preview;
      btn.addEventListener("click", () => void openConversation(conv.id, "messages"));
      refs.convList.appendChild(btn);
    }
  }

  function showDraftChat(from: Screen): void {
    if (!config) return;
    activeConversationId = null;
    chatBackScreen = from;
    clearError();
    refs.chatMessages.replaceChildren();

    if (config.welcomeMessage) appendWelcomeToChat();

    setScreen("chat");
    updateMenuDownloadState();
    scrollChat(true);
  }

  async function openConversation(
    conversationId: string,
    back: Screen,
  ): Promise<void> {
    if (!config) return;
    activeConversationId = conversationId;
    chatBackScreen = back;
    refs.chatMessages.replaceChildren();
    clearError();

    try {
      if (!visitorToken) return;
      const messages = await fetchConversation(
        publicKey,
        visitorToken,
        conversationId,
      );
      if (messages.length === 0 && config.welcomeMessage) {
        appendWelcomeToChat();
      } else {
        for (const m of messages) renderMessage(m);
      }
    } catch (err) {
      showError(friendlyError(err instanceof Error ? err.message : "REQUEST_FAILED"));
    }

    setScreen("chat");
    updateMenuDownloadState();
    scrollChat(true);
  }

  async function ensureConversation(): Promise<string | null> {
    if (activeConversationId) return activeConversationId;
    try {
      if (!visitorToken) return null;
      const id = await createConversation(publicKey, visitorToken);
      activeConversationId = id;
      updateMenuDownloadState();
      return id;
    } catch (err) {
      showError(friendlyError(err instanceof Error ? err.message : "REQUEST_FAILED"));
      return null;
    }
  }

  function renderPending(): void {
    refs.pending.innerHTML = "";
    refs.pending.dataset.visible = pendingFiles.length > 0 ? "true" : "false";
    for (const item of pendingFiles) {
      const chip = document.createElement("span");
      chip.className = "pending-chip";
      const label = document.createElement("span");
      label.textContent = item.file.name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        const idx = pendingFiles.findIndex((p) => p.id === item.id);
        if (idx >= 0) pendingFiles.splice(idx, 1);
        renderPending();
        updateSendState();
      });
      chip.append(label, remove);
      refs.pending.appendChild(chip);
    }
    updateSendState();
  }

  function renderAttachments(
    container: HTMLElement,
    attachments: MessageAttachment[],
  ): void {
    if (attachments.length === 0) return;
    const wrap = document.createElement("div");
    wrap.className = "attachments";
    for (const file of attachments) {
      if (file.kind === "image") {
        const img = document.createElement("img");
        img.src = file.url;
        img.alt = file.fileName;
        img.loading = "lazy";
        img.addEventListener("click", () => window.open(file.url, "_blank"));
        wrap.appendChild(img);
      } else {
        const link = document.createElement("a");
        link.className = "file-card";
        link.href = file.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = `📎 ${file.fileName}`;
        wrap.appendChild(link);
      }
    }
    container.appendChild(wrap);
  }

  function renderMessage(message: ChatMessage): void {
    if (message.role === "system") return;
    const row = document.createElement("div");
    row.className = `row sai-message-row ${message.role === "user" ? "user sai-message-row--user" : "bot sai-message-row--bot"}`;
    row.dataset.messageId = message.id;

    if (message.role !== "user") {
      const av = document.createElement("div");
      av.className = "av";
      if (config) setAvatar(av, config);
      row.appendChild(av);
    }

    const msg = document.createElement("div");
    msg.className = "msg sai-message-bubble";
    if (message.content && !message.content.startsWith("[Shared")) {
      msg.innerHTML = renderInline(message.content);
    }
    if (message.attachments?.length) {
      renderAttachments(msg, message.attachments);
    }
    row.appendChild(msg);
    refs.chatMessages.appendChild(row);

    if (
      message.role === "assistant" &&
      refs.root.dataset.open !== "true" &&
      message.id !== "welcome"
    ) {
      unread += 1;
      updateBadge();
    }

    scrollChat();
  }

  function showTyping(): HTMLDivElement {
    const row = document.createElement("div");
    row.className = "row bot";
    row.dataset.typing = "true";
    const av = document.createElement("div");
    av.className = "av";
    if (config) setAvatar(av, config);
    const t = document.createElement("div");
    t.className = "typing";
    t.innerHTML = `<span></span><span></span><span></span>`;
    row.append(av, t);
    refs.chatMessages.appendChild(row);
    scrollChat();
    return row;
  }

  async function send(): Promise<void> {
    if (!config || sending || !visitorToken) return;
    const text = refs.input.value.trim();
    const files = [...pendingFiles];
    if (!text && files.length === 0) return;
    clearError();

    const convId = await ensureConversation();
    if (!convId) return;

    const savedText = text;
    const savedFiles = files.map((f) => f.file);

    refs.input.value = "";
    pendingFiles.length = 0;
    renderPending();
    autoResize();
    sending = true;
    updateSendState();

    renderMessage({
      id: `local-${Date.now().toString(36)}`,
      role: "user",
      content: text || `[Sending ${savedFiles.length} file(s)…]`,
      createdAt: new Date().toISOString(),
    });

    const typingRow = showTyping();

    try {
      const uploaded = await Promise.all(
        savedFiles.map((file) =>
          uploadAttachment(publicKey, visitorToken!, convId, file),
        ),
      );
      const reply = await postMessage(publicKey, visitorToken!, convId, {
        message: savedText || undefined,
        attachments: uploaded,
      });
      typingRow.remove();
      renderMessage(reply);
      void refreshConversations();
    } catch (err) {
      typingRow.remove();
      const code = err instanceof Error ? err.message : "REQUEST_FAILED";
      showError(friendlyError(code), () => {
        refs.input.value = savedText;
        for (const file of savedFiles) {
          pendingFiles.push({ id: `r-${Date.now()}`, file });
        }
        renderPending();
        void send();
      });
    } finally {
      sending = false;
      updateSendState();
      refs.input.focus();
    }
  }

  function friendlyError(code: string): string {
    switch (code) {
      case "RATE_LIMITED":
        return "Sending too fast. Please slow down.";
      case "ORIGIN_NOT_ALLOWED":
        return "This widget isn't allowed on this site.";
      case "WIDGET_INACTIVE":
      case "WIDGET_NOT_FOUND":
        return "The widget is unavailable right now.";
      case "CONVERSATION_NOT_FOUND":
        return "This conversation could not be found.";
      case "STORAGE_NOT_CONFIGURED":
        return "File uploads are not enabled yet.";
      case "FILE_TOO_LARGE":
        return "That file is too large.";
      case "FILE_TYPE_NOT_ALLOWED":
        return "That file type is not supported.";
      case "UPLOAD_FAILED":
        return "Could not upload the file.";
      default:
        return "Something went wrong. Please try again.";
    }
  }

  function autoResize(): void {
    refs.input.style.height = "auto";
    refs.input.style.height = `${Math.min(refs.input.scrollHeight, 120)}px`;
  }

  refs.bubble.addEventListener("click", () => toggle());
  refs.panel.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => setOpen(false));
  });
  refs.panel
    .querySelector("[data-new-chat]")
    ?.addEventListener("click", () => showDraftChat("home"));
  refs.panel
    .querySelector("[data-new-chat-home]")
    ?.addEventListener("click", () => showDraftChat("home"));
  refs.panel
    .querySelector("[data-new-chat-list]")
    ?.addEventListener("click", () => showDraftChat("messages"));
  refs.panel.querySelector("[data-back]")?.addEventListener("click", () => {
    activeConversationId = null;
    updateMenuDownloadState();
    setScreen(chatBackScreen);
  });
  refs.menuToggle.addEventListener("click", toggleHeaderMenu);
  refs.menuExpand.addEventListener("click", () => {
    closeHeaderMenu();
    setExpandPreference(!expandPreference);
  });
  refs.menuDownload.addEventListener("click", () => void handleDownloadTranscript());
  shadow.addEventListener("click", (event) => {
    if (!refs.menuWrap.contains(event.target as Node)) closeHeaderMenu();
  });
  refs.tabHome.addEventListener("click", () => setScreen("home"));
  refs.tabMessages.addEventListener("click", () => setScreen("messages"));
  refs.attachBtn.addEventListener("click", () => refs.fileInput.click());
  refs.fileInput.addEventListener("change", () => {
    const list = refs.fileInput.files;
    if (!list) return;
    for (const file of Array.from(list)) {
      if (pendingFiles.length >= MAX_FILES) break;
      pendingFiles.push({ id: `p-${Date.now()}`, file });
    }
    refs.fileInput.value = "";
    renderPending();
  });
  refs.chatMessages.addEventListener("scroll", () => {
    const { scrollTop, scrollHeight, clientHeight } = refs.chatMessages;
    isAtBottom = scrollHeight - (scrollTop + clientHeight) < 40;
  });
  refs.input.addEventListener("input", () => {
    autoResize();
    updateSendState();
  });
  refs.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
    if (event.key === "Escape") setOpen(false);
  });
  refs.sendBtn.addEventListener("click", () => void send());
  refs.errorWrap.querySelector("[data-retry]")!.addEventListener("click", () => {
    if (lastErrorRetry) lastErrorRetry();
    clearError();
  });
  void (async () => {
    try {
      if (preview && options?.initialConfig) {
        applyConfig({
          ...options.initialConfig,
          fontFamily: options.initialConfig.fontFamily ?? "inter",
          customCss: options.initialConfig.customCss ?? "",
          botAvatarSize: options.initialConfig.botAvatarSize ?? 42,
          launcherIconSize: options.initialConfig.launcherIconSize ?? 28,
        });
        if (options.startOpen !== false) setOpen(true);
        updateSendState();
        return;
      }

      const session = await initVisitorSession(publicKey);
      visitorToken = session.visitorToken;

      if (options?.initialConfig) {
        applyConfig({
          ...options.initialConfig,
          fontFamily: options.initialConfig.fontFamily ?? "inter",
          customCss: options.initialConfig.customCss ?? "",
          botAvatarSize: options.initialConfig.botAvatarSize ?? 42,
          launcherIconSize: options.initialConfig.launcherIconSize ?? 28,
        });
      } else {
        const cfg = await fetchConfig(publicKey);
        applyConfig(cfg);
      }
      if (!preview) {
        await refreshConversations();
      } else if (options?.startOpen !== false) {
        setOpen(true);
      }
      updateSendState();
    } catch (err) {
      const code = err instanceof Error ? err.message : "WIDGET_NOT_FOUND";
      if (
        !preview &&
        (code === "WIDGET_INACTIVE" || code === "WIDGET_NOT_FOUND")
      ) {
        host.remove();
        return;
      }
      showError(friendlyError(code));
      refs.input.disabled = true;
    }
  })();

  if (preview) {
    return {
      updateConfig: applyConfig,
      destroy: () => host.remove(),
      setOpen,
    };
  }
}

function buildShell(shadow: ShadowRoot): Refs {
  const root = document.createElement("div");
  root.id = "sai-widget-root";
  root.className = "root sai-root";
  root.dataset.position = "bottom-right";
  root.dataset.open = "false";
  root.dataset.unread = "false";
  const panel = document.createElement("div");
  panel.id = "sai-widget-panel";
  panel.className = "panel sai-panel";
  panel.dataset.expanded = "false";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Support chat");

  panel.innerHTML = `
    <div id="sai-widget-shell" class="shell sai-shell" data-screen="home">
      <section id="sai-screen-home" class="screen sai-screen" data-view="home">
        <div id="sai-home-hero" class="home-hero sai-home-hero">
          <div class="home-top sai-home-top">
            <div class="home-brand sai-home-brand">
              <div id="sai-home-logo" class="home-logo sai-home-logo"></div>
              <span id="sai-home-name" class="home-name sai-home-name"></span>
            </div>
            <button type="button" class="icon-btn sai-icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
          </div>
          <p id="sai-home-greeting" class="home-greeting sai-home-greeting">Hi there 👋</p>
          <h1 id="sai-home-title" class="home-title sai-home-title">Help is on the way!</h1>
        </div>
        <div id="sai-home-body" class="home-body sai-home-body">
          <button type="button" id="sai-home-action-card" class="action-card sai-action-card" data-new-chat-home>
            <div class="action-card-row sai-action-card-row">
              <div>
                <h3>Send us a message</h3>
                <p>We will reply as soon as we can</p>
              </div>
              <span class="chevron sai-chevron"><span class="i" data-icon="send" data-size="22"></span></span>
            </div>
          </button>
          <div id="sai-home-promo" class="promo-card sai-promo-card">
            <p id="sai-home-promo-text"></p>
            <button type="button" id="sai-home-start-chat" class="btn-primary sai-btn-primary" data-new-chat>Start chatting</button>
          </div>
        </div>
      </section>

      <section id="sai-screen-messages" class="screen sai-screen" data-view="messages">
        <div id="sai-messages-header" class="screen-header sai-screen-header">
          <h2>Messages</h2>
          <button type="button" class="icon-btn sai-icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
        </div>
        <div id="sai-messages-list" class="conv-list sai-conv-list"></div>
        <div id="sai-messages-footer" class="messages-footer-cta sai-messages-footer">
          <button type="button" id="sai-messages-new-chat" class="btn-pill sai-btn-pill" data-new-chat-list>
            Send us a message
            <span class="i" data-icon="send" data-size="18"></span>
          </button>
        </div>
      </section>

      <section id="sai-screen-chat" class="screen sai-screen" data-view="chat">
        <div id="sai-chat-header" class="chat-header sai-chat-header">
          <button type="button" id="sai-chat-back" class="back sai-back-btn" data-back aria-label="Back"><span class="i" data-icon="back" data-size="22"></span></button>
          <div class="chat-header-info sai-chat-header-info">
            <div id="sai-chat-avatar" class="chat-header-av sai-chat-avatar"></div>
            <div>
              <h3 id="sai-chat-title" class="chat-header-title sai-chat-title"></h3>
              <p id="sai-chat-subtitle" class="chat-header-sub sai-chat-subtitle"></p>
            </div>
          </div>
          <div class="chat-header-actions sai-chat-header-actions">
            <div id="sai-header-menu-wrap" class="header-menu-wrap sai-header-menu-wrap">
              <button type="button" class="icon-btn sai-icon-btn" data-menu-toggle aria-label="More options" aria-expanded="false" aria-haspopup="true"><span class="i" data-icon="more" data-size="20"></span></button>
              <div id="sai-header-menu" class="header-menu sai-header-menu" data-open="false" role="menu">
                <button type="button" class="header-menu-item sai-header-menu-item" data-menu-expand role="menuitem">
                  <span class="i menu-expand-icon" data-icon="arrows-out" data-size="18"></span>
                  <span class="menu-expand-label">Expand window</span>
                </button>
                <button type="button" class="header-menu-item sai-header-menu-item" data-menu-download role="menuitem" disabled>
                  <span class="i" data-icon="download" data-size="18"></span>
                  <span>Download transcript</span>
                </button>
              </div>
            </div>
            <button type="button" class="icon-btn sai-icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
          </div>
        </div>
        <div id="sai-chat-error" class="error sai-error" data-visible="false">
          <span></span>
          <button type="button" data-retry>Retry</button>
        </div>
        <div id="sai-chat-messages" class="chat-messages sai-chat-messages" role="log" aria-live="polite"></div>
        <div id="sai-chat-pending" class="pending sai-pending" data-visible="false"></div>
        <div id="sai-chat-composer" class="composer sai-composer">
          <div class="composer-box sai-composer-box">
            <textarea id="sai-composer-input" class="composer-input sai-composer-input" rows="1" autocomplete="off"></textarea>
            <div class="composer-toolbar sai-composer-toolbar">
              <div class="composer-tools sai-composer-tools">
                <button type="button" id="sai-composer-attach" class="tool-btn attach sai-tool-btn" aria-label="Attach"><span class="i" data-icon="attach" data-size="20"></span></button>
                <button type="button" class="tool-btn sai-tool-btn" aria-label="Emoji"><span class="i" data-icon="smile" data-size="20"></span></button>
              </div>
              <button type="button" id="sai-composer-send" class="composer-send sai-composer-send" aria-label="Send" disabled><span class="i" data-icon="arrow-up" data-size="20"></span></button>
            </div>
          </div>
        </div>
        <input id="sai-file-input" class="file-input sai-file-input" type="file" multiple accept="${ACCEPT}" />
      </section>

      <nav id="sai-tabbar" class="tabbar sai-tabbar">
        <button type="button" id="sai-tab-home" class="tab-btn sai-tab-btn" data-tab="home" data-active="true">
          <span class="i" data-icon="home" data-size="22"></span>
          <span>Home</span>
        </button>
        <button type="button" id="sai-tab-messages" class="tab-btn sai-tab-btn" data-tab="messages" data-active="false">
          <span class="i" data-icon="messages" data-size="22"></span>
          <span>Messages</span>
        </button>
      </nav>
    </div>
  `;

  const bubble = document.createElement("button");
  bubble.id = "sai-widget-launcher";
  bubble.className = "bubble sai-bubble";
  bubble.type = "button";
  bubble.setAttribute("aria-label", "Open chat");
  bubble.innerHTML = `
    <span class="icon-open"><span class="i" data-icon="chat" data-size="26"></span></span>
    <span class="icon-close"><span class="i" data-icon="x" data-size="26"></span></span>
    <span class="badge" aria-hidden="true"></span>
  `;

  root.append(panel, bubble);
  shadow.appendChild(root);

  const shell = panel.querySelector(".shell") as HTMLDivElement;
  const promoText = panel.querySelector("#sai-home-promo-text") as HTMLParagraphElement;

  return {
    root,
    bubble,
    panel,
    shell,
    styleEl: shadow.querySelector("style") as HTMLStyleElement,
    convList: panel.querySelector(".conv-list") as HTMLDivElement,
    chatMessages: panel.querySelector(".chat-messages") as HTMLDivElement,
    errorWrap: panel.querySelector(".error") as HTMLDivElement,
    errorText: panel.querySelector(".error span") as HTMLSpanElement,
    pending: panel.querySelector(".pending") as HTMLDivElement,
    fileInput: panel.querySelector(".file-input") as HTMLInputElement,
    input: panel.querySelector(".composer-input") as HTMLTextAreaElement,
    sendBtn: panel.querySelector(".composer-send") as HTMLButtonElement,
    attachBtn: panel.querySelector(".attach") as HTMLButtonElement,
    badge: bubble.querySelector(".badge") as HTMLSpanElement,
    tabHome: panel.querySelector('[data-tab="home"]') as HTMLButtonElement,
    tabMessages: panel.querySelector('[data-tab="messages"]') as HTMLButtonElement,
    homeName: panel.querySelector(".home-name") as HTMLSpanElement,
    homeLogo: panel.querySelector(".home-logo") as HTMLDivElement,
    chatTitle: panel.querySelector(".chat-header-title") as HTMLHeadingElement,
    chatSubtitle: panel.querySelector(".chat-header-sub") as HTMLParagraphElement,
    chatAvatar: panel.querySelector(".chat-header-av") as HTMLDivElement,
    promoText,
    menuWrap: panel.querySelector(".header-menu-wrap") as HTMLDivElement,
    menuToggle: panel.querySelector("[data-menu-toggle]") as HTMLButtonElement,
    headerMenu: panel.querySelector(".header-menu") as HTMLDivElement,
    menuExpand: panel.querySelector("[data-menu-expand]") as HTMLButtonElement,
    menuExpandIcon: panel.querySelector(".menu-expand-icon") as HTMLSpanElement,
    menuExpandLabel: panel.querySelector(".menu-expand-label") as HTMLSpanElement,
    menuDownload: panel.querySelector("[data-menu-download]") as HTMLButtonElement,
  };
}
