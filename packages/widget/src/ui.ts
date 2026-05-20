import {
  fetchConfig,
  fetchSession,
  postMessage,
  uploadAttachment,
} from "./api";
import { ICON_ATTACH, ICON_BOT, ICON_CHAT, ICON_CLOSE, ICON_SEND } from "./icons";
import { renderInline } from "./markdown";
import { getOpenState, getSessionId, setOpenState } from "./state";
import { buildStyles } from "./styles";
import type { ChatMessage, MessageAttachment, WidgetConfig } from "./types";

const HOST_ID = "support-ai-widget-host";
const MAX_FILES = 3;
const ACCEPT =
  "image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type Refs = {
  root: HTMLDivElement;
  bubble: HTMLButtonElement;
  panel: HTMLDivElement;
  headerTitle: HTMLSpanElement;
  headerSubtitle: HTMLDivElement;
  headerAvatar: HTMLDivElement;
  closeBtn: HTMLButtonElement;
  messages: HTMLDivElement;
  errorWrap: HTMLDivElement;
  errorText: HTMLSpanElement;
  pending: HTMLDivElement;
  fileInput: HTMLInputElement;
  attachBtn: HTMLButtonElement;
  input: HTMLTextAreaElement;
  send: HTMLButtonElement;
  badge: HTMLSpanElement;
};

type PendingFile = { id: string; file: File };

export function mount(publicKey: string): void {
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.all = "initial";
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });

  const styleEl = document.createElement("style");
  shadow.appendChild(styleEl);

  const refs = buildSkeleton(shadow);
  styleEl.textContent = buildStyles("#0066FF");

  const sessionId = getSessionId(publicKey);

  let config: WidgetConfig | null = null;
  let sending = false;
  let lastErrorRetry: (() => void) | null = null;
  let isAtBottom = true;
  let unread = 0;
  const pendingFiles: PendingFile[] = [];

  function setOpen(open: boolean): void {
    refs.root.dataset.open = open ? "true" : "false";
    setOpenState(publicKey, open);
    if (open) {
      unread = 0;
      updateBadge();
      requestAnimationFrame(() => {
        refs.input.focus();
        scrollToBottom();
      });
    }
  }

  function toggle(): void {
    setOpen(refs.root.dataset.open !== "true");
  }

  function updateBadge(): void {
    if (unread > 0) {
      refs.root.dataset.unread = "true";
      refs.badge.textContent = unread > 9 ? "9+" : String(unread);
    } else {
      refs.root.dataset.unread = "false";
      refs.badge.textContent = "";
    }
  }

  function showError(message: string, retry?: () => void): void {
    refs.errorText.textContent = message;
    refs.errorWrap.style.display = "flex";
    lastErrorRetry = retry ?? null;
    refs.errorWrap.querySelector("button")!.style.display = retry
      ? "inline-flex"
      : "none";
  }

  function clearError(): void {
    refs.errorWrap.style.display = "none";
    refs.errorText.textContent = "";
    lastErrorRetry = null;
  }

  function scrollToBottom(force = false): void {
    if (force || isAtBottom) {
      refs.messages.scrollTop = refs.messages.scrollHeight;
    }
  }

  function updateSendState(): void {
    const canSend =
      !sending &&
      (refs.input.value.trim().length > 0 || pendingFiles.length > 0);
    refs.send.disabled = !canSend;
    refs.attachBtn.disabled = sending || pendingFiles.length >= MAX_FILES;
  }

  function renderPending(): void {
    refs.pending.innerHTML = "";
    refs.pending.dataset.visible =
      pendingFiles.length > 0 ? "true" : "false";
    for (const item of pendingFiles) {
      const chip = document.createElement("span");
      chip.className = "pending-chip";
      const label = document.createElement("span");
      label.textContent = item.file.name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove file");
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        const idx = pendingFiles.findIndex((p) => p.id === item.id);
        if (idx >= 0) pendingFiles.splice(idx, 1);
        renderPending();
        updateSendState();
      });
      chip.appendChild(label);
      chip.appendChild(remove);
      refs.pending.appendChild(chip);
    }
    updateSendState();
  }

  function renderAttachments(
    container: HTMLElement,
    attachments: MessageAttachment[],
    isUser: boolean,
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
    row.className = `row ${message.role === "user" ? "user" : "bot"}`;

    if (message.role !== "user") {
      const av = document.createElement("div");
      av.className = "av";
      if (config?.botAvatarUrl) {
        const img = document.createElement("img");
        img.src = config.botAvatarUrl;
        img.alt = "";
        av.appendChild(img);
      } else {
        av.innerHTML = ICON_BOT;
      }
      row.appendChild(av);
    }

    const msg = document.createElement("div");
    msg.className = "msg";
    if (message.content && !message.content.startsWith("[Shared")) {
      msg.innerHTML = renderInline(message.content);
    }
    if (message.attachments?.length) {
      renderAttachments(msg, message.attachments, message.role === "user");
    }
    row.appendChild(msg);

    refs.messages.appendChild(row);

    if (
      message.role === "assistant" &&
      refs.root.dataset.open !== "true" &&
      message.id !== "welcome"
    ) {
      unread += 1;
      updateBadge();
    }

    scrollToBottom();
  }

  function showTyping(): HTMLDivElement {
    const row = document.createElement("div");
    row.className = "row bot";
    row.dataset.typing = "true";
    const av = document.createElement("div");
    av.className = "av";
    av.innerHTML = ICON_BOT;
    const t = document.createElement("div");
    t.className = "typing";
    t.innerHTML = `<span></span><span></span><span></span>`;
    row.appendChild(av);
    row.appendChild(t);
    refs.messages.appendChild(row);
    scrollToBottom();
    return row;
  }

  function setSending(value: boolean): void {
    sending = value;
    updateSendState();
  }

  async function send(): Promise<void> {
    if (!config || sending) return;
    const text = refs.input.value.trim();
    const files = [...pendingFiles];
    if (!text && files.length === 0) return;
    clearError();

    const savedText = text;
    const savedFiles = files.map((f) => f.file);

    refs.input.value = "";
    pendingFiles.length = 0;
    renderPending();
    autoResize();
    setSending(true);

    const optimistic: ChatMessage = {
      id: `local-${Date.now().toString(36)}`,
      role: "user",
      content: text || `[Sending ${savedFiles.length} file(s)…]`,
      createdAt: new Date().toISOString(),
      attachments: savedFiles.map((f, i) => ({
        id: `local-a-${i.toString()}`,
        kind: f.type.startsWith("image/") ? "image" : "document",
        mimeType: f.type,
        fileName: f.name,
        fileSize: f.size,
        url: f.type.startsWith("image/") ? URL.createObjectURL(f) : "#",
      })),
    };
    renderMessage(optimistic);

    const typingRow = showTyping();

    try {
      const uploaded = await Promise.all(
        savedFiles.map((file) =>
          uploadAttachment(config!.publicKey, sessionId, file),
        ),
      );

      const reply = await postMessage(config.publicKey, sessionId, {
        message: savedText || undefined,
        attachments: uploaded,
      });

      typingRow.remove();
      renderMessage(reply);
    } catch (err) {
      typingRow.remove();
      const code = err instanceof Error ? err.message : "REQUEST_FAILED";
      showError(friendlyError(code), () => {
        refs.input.value = savedText;
        for (const file of savedFiles) {
          pendingFiles.push({
            id: `retry-${Date.now().toString(36)}`,
            file,
          });
        }
        renderPending();
        void send();
      });
    } finally {
      setSending(false);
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
      case "STORAGE_NOT_CONFIGURED":
        return "File uploads are not enabled on the server yet.";
      case "FILE_TOO_LARGE":
        return "That file is too large.";
      case "FILE_TYPE_NOT_ALLOWED":
        return "That file type is not supported.";
      case "UPLOAD_FAILED":
        return "Could not upload the file. Check storage configuration.";
      case "FILE_NOT_UPLOADED":
        return "Upload did not complete. Please try again.";
      case "OPENAI_UNAVAILABLE":
      case "OPENAI_TIMEOUT":
        return "Assistant is taking a moment. Try again.";
      default:
        return "Something went wrong. Please try again.";
    }
  }

  function autoResize(): void {
    refs.input.style.height = "auto";
    refs.input.style.height = `${Math.min(refs.input.scrollHeight, 120)}px`;
  }

  refs.bubble.addEventListener("click", () => toggle());
  refs.closeBtn.addEventListener("click", () => setOpen(false));

  refs.attachBtn.addEventListener("click", () => refs.fileInput.click());

  refs.fileInput.addEventListener("change", () => {
    const list = refs.fileInput.files;
    if (!list) return;
    for (const file of Array.from(list)) {
      if (pendingFiles.length >= MAX_FILES) break;
      pendingFiles.push({ id: `p-${Date.now().toString(36)}`, file });
    }
    refs.fileInput.value = "";
    renderPending();
  });

  refs.messages.addEventListener("scroll", () => {
    const { scrollTop, scrollHeight, clientHeight } = refs.messages;
    isAtBottom = scrollHeight - (scrollTop + clientHeight) < 32;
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

  refs.send.addEventListener("click", () => void send());

  refs.errorWrap.querySelector("button")!.addEventListener("click", () => {
    if (lastErrorRetry) lastErrorRetry();
    clearError();
  });

  void (async (): Promise<void> => {
    try {
      const cfg = await fetchConfig(publicKey);
      config = cfg;
      styleEl.textContent = buildStyles(cfg.brandColor);
      refs.root.dataset.position = cfg.position;
      refs.headerTitle.textContent = cfg.botName || "Support";
      refs.headerSubtitle.innerHTML = `<span class="dot"></span><span>Online · ${escapeText(cfg.companyName)}</span>`;
      refs.headerAvatar.innerHTML = "";
      if (cfg.botAvatarUrl) {
        const img = document.createElement("img");
        img.src = cfg.botAvatarUrl;
        img.alt = "";
        refs.headerAvatar.appendChild(img);
      } else {
        refs.headerAvatar.innerHTML = ICON_BOT;
      }
      refs.input.placeholder = cfg.placeholder || "Type a message…";

      const restored = await fetchSession(publicKey, sessionId);
      if (restored.messages.length > 0) {
        for (const m of restored.messages) renderMessage(m);
      } else if (cfg.welcomeMessage) {
        renderMessage({
          id: "welcome",
          role: "assistant",
          content: cfg.welcomeMessage,
          createdAt: new Date().toISOString(),
        });
      }
      scrollToBottom(true);
      if (getOpenState(publicKey)) setOpen(true);
      updateSendState();
    } catch (err) {
      const code = err instanceof Error ? err.message : "WIDGET_NOT_FOUND";
      refs.headerTitle.textContent = "Support";
      refs.input.placeholder = "Unavailable";
      refs.input.disabled = true;
      refs.send.disabled = true;
      refs.attachBtn.disabled = true;
      showError(friendlyError(code));
    }
  })();
}

function buildSkeleton(shadow: ShadowRoot): Refs {
  const root = document.createElement("div");
  root.className = "root";
  root.dataset.position = "bottom-right";
  root.dataset.open = "false";
  root.dataset.unread = "false";

  const panel = document.createElement("div");
  panel.className = "panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Support chat");

  panel.innerHTML = `
    <div class="header">
      <div class="avatar"></div>
      <div class="meta">
        <div class="title"><span></span></div>
        <div class="subtitle"></div>
      </div>
      <button class="close" type="button" aria-label="Close chat">${ICON_CLOSE}</button>
    </div>
    <div class="messages" role="log" aria-live="polite"></div>
    <div class="error" style="display:none">
      <span></span>
      <button type="button">Retry</button>
    </div>
    <div class="pending" data-visible="false"></div>
    <form class="form" novalidate>
      <input class="file-input" type="file" multiple accept="${ACCEPT}" />
      <button class="attach" type="button" aria-label="Attach file">${ICON_ATTACH}</button>
      <div class="input-wrap">
        <textarea class="input" rows="1" autocomplete="off" spellcheck="true"></textarea>
      </div>
      <button class="send" type="submit" aria-label="Send" disabled>${ICON_SEND}</button>
    </form>
    <div class="footer"><a href="https://support-ai.com" target="_blank" rel="noopener noreferrer">Powered by Support AI</a></div>
  `;

  const bubble = document.createElement("button");
  bubble.className = "bubble";
  bubble.type = "button";
  bubble.setAttribute("aria-label", "Open chat");
  bubble.innerHTML = `
    <span class="icon-open">${ICON_CHAT}</span>
    <span class="icon-close">${ICON_CLOSE}</span>
    <span class="badge" aria-hidden="true"></span>
  `;

  root.appendChild(panel);
  root.appendChild(bubble);
  shadow.appendChild(root);

  const form = panel.querySelector(".form") as HTMLFormElement;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  return {
    root,
    bubble,
    panel,
    headerTitle: panel.querySelector(".header .title span") as HTMLSpanElement,
    headerSubtitle: panel.querySelector(".header .subtitle") as HTMLDivElement,
    headerAvatar: panel.querySelector(".header .avatar") as HTMLDivElement,
    closeBtn: panel.querySelector(".header .close") as HTMLButtonElement,
    messages: panel.querySelector(".messages") as HTMLDivElement,
    errorWrap: panel.querySelector(".error") as HTMLDivElement,
    errorText: panel.querySelector(".error span") as HTMLSpanElement,
    pending: panel.querySelector(".pending") as HTMLDivElement,
    fileInput: panel.querySelector(".file-input") as HTMLInputElement,
    attachBtn: panel.querySelector(".attach") as HTMLButtonElement,
    input: panel.querySelector(".input") as HTMLTextAreaElement,
    send: panel.querySelector(".send") as HTMLButtonElement,
    badge: bubble.querySelector(".badge") as HTMLSpanElement,
  };
}

function escapeText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
