# 29 – Embeddable Widget Script

## Goal

Build a single, tiny JS file (`widget.js`) that:
1. Reads `data-widget-id` from its own `<script>` tag
2. Fetches the widget's appearance config from `/v1/chat/widget/:publicKey`
3. Renders a floating chat bubble + chat panel on the host site
4. Sends/receives messages via `/v1/chat/message`
5. Persists the session ID in `localStorage` so chats survive reloads

The widget is **vanilla TypeScript + DOM** (no React/Preact) to keep the bundle under 10 KB gzipped and avoid clashing with the host site's libraries.

## Folder

```
packages/widget/
├── src/
│   ├── index.ts        # entry; orchestrates everything
│   ├── api.ts          # fetch wrappers
│   ├── ui.ts           # DOM rendering
│   ├── styles.ts       # CSS as a string (injected once)
│   ├── state.ts        # sessionId + open/closed state
│   └── types.ts
├── build.ts            # esbuild config
├── tsconfig.json
└── package.json
```

## Build setup

`packages/widget/build.ts`:

```ts
import esbuild from "esbuild";
import { rmSync, mkdirSync, copyFileSync } from "node:fs";

const apiUrl = process.env.WIDGET_API_URL ?? "http://localhost:4000";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });

await esbuild.build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "iife",
  globalName: "SupportAIWidget",
  minify: true,
  sourcemap: false,
  target: ["es2020"],
  outfile: "dist/widget.js",
  define: {
    "process.env.API_URL": JSON.stringify(apiUrl),
  },
});

copyFileSync("dist/widget.js", "../../apps/web/public/widget.js");
console.log("widget.js built & copied to apps/web/public");
```

`packages/widget/package.json`:

```json
{
  "name": "@support-ai/widget",
  "private": true,
  "scripts": {
    "build": "tsx build.ts",
    "dev": "WIDGET_API_URL=http://localhost:4000 tsx --watch build.ts"
  },
  "devDependencies": {
    "esbuild": "^0.21.0",
    "tsx": "^4.10.0",
    "typescript": "^5.4.0"
  }
}
```

`packages/widget/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "es2020",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "lib": ["dom", "es2020"],
    "isolatedModules": true
  },
  "include": ["src/**/*", "build.ts"]
}
```

## Types

```ts
// src/types.ts
export type WidgetConfig = {
  publicKey: string;
  brandColor: string;
  position: "bottom-right" | "bottom-left";
  welcomeMessage: string;
  placeholder: string;
  botName: string;
  botAvatarUrl: string | null;
  companyName: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
};
```

## API client

```ts
// src/api.ts
import type { ChatMessage, WidgetConfig } from "./types";

const API_URL = (process.env.API_URL as string) || "";

export async function fetchConfig(publicKey: string): Promise<WidgetConfig> {
  const res = await fetch(`${API_URL}/v1/chat/widget/${encodeURIComponent(publicKey)}`);
  if (!res.ok) throw new Error("widget_not_found");
  return res.json();
}

export async function fetchSession(publicKey: string, sessionId: string): Promise<{ messages: ChatMessage[] }> {
  const res = await fetch(`${API_URL}/v1/chat/session/${publicKey}/${sessionId}`);
  if (!res.ok) return { messages: [] };
  return res.json();
}

export async function postMessage(publicKey: string, sessionId: string, message: string): Promise<ChatMessage> {
  const res = await fetch(`${API_URL}/v1/chat/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      widgetPublicKey: publicKey,
      sessionId,
      message,
      pageUrl: window.location.href,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.code || "request_failed");
  }
  return res.json();
}
```

## State (sessionId)

```ts
// src/state.ts
const KEY = "support-ai:sessionId";

export function getSessionId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}
```

## Styles

```ts
// src/styles.ts
export function css(brand: string) {
  return `
.sai-root, .sai-root * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.sai-root { position: fixed; z-index: 2147483000; }
.sai-bubble {
  width: 56px; height: 56px; border-radius: 9999px;
  background: ${brand}; color: #fff;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 10px 25px rgba(0,0,0,.15); cursor: pointer; border: 0;
  transition: transform .15s ease;
}
.sai-bubble:hover { transform: scale(1.05); }
.sai-panel {
  position: absolute; bottom: 72px; width: 360px; max-height: 560px;
  background: #fff; border-radius: 16px; overflow: hidden;
  box-shadow: 0 20px 50px rgba(0,0,0,.2); display: none;
  flex-direction: column;
}
.sai-panel.sai-open { display: flex; }
.sai-header { padding: 12px 16px; color: #fff; background: ${brand}; font-weight: 600; }
.sai-messages { flex: 1; padding: 16px; overflow-y: auto; }
.sai-msg { margin-bottom: 8px; display: flex; }
.sai-msg.user { justify-content: flex-end; }
.sai-bubble-msg { padding: 8px 12px; border-radius: 12px; max-width: 80%; font-size: 14px; line-height: 1.4; white-space: pre-wrap; }
.sai-msg.user .sai-bubble-msg { background: ${brand}; color: #fff; }
.sai-msg.bot  .sai-bubble-msg { background: #F1F5F9; color: #0F172A; }
.sai-typing { color: #64748B; font-size: 13px; padding: 0 16px 8px; }
.sai-form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #E2E8F0; }
.sai-input { flex: 1; padding: 10px 12px; border: 1px solid #CBD5E1; border-radius: 10px; font-size: 14px; outline: none; }
.sai-input:focus { border-color: ${brand}; }
.sai-send { background: ${brand}; color: #fff; border: 0; padding: 0 14px; border-radius: 10px; cursor: pointer; }
.sai-footer { font-size: 11px; color: #94A3B8; text-align: center; padding: 6px; }
@media (max-width: 480px) {
  .sai-panel { width: calc(100vw - 24px); right: 12px !important; left: 12px !important; }
}
`;
}
```

## UI

```ts
// src/ui.ts
import { css } from "./styles";
import type { ChatMessage, WidgetConfig } from "./types";

export type UIHandles = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  appendMessage: (msg: ChatMessage) => void;
  setTyping: (typing: boolean) => void;
  setError: (text: string | null) => void;
};

export function mount(cfg: WidgetConfig, onSend: (text: string) => void): UIHandles {
  // Inject CSS once
  if (!document.getElementById("sai-style")) {
    const style = document.createElement("style");
    style.id = "sai-style";
    style.textContent = css(cfg.brandColor);
    document.head.appendChild(style);
  }

  const root = document.createElement("div");
  root.className = "sai-root";
  Object.assign(root.style, cfg.position === "bottom-left"
    ? { bottom: "20px", left: "20px" }
    : { bottom: "20px", right: "20px" });

  root.innerHTML = `
    <div class="sai-panel">
      <div class="sai-header">${escapeHtml(cfg.botName)}</div>
      <div class="sai-messages"></div>
      <div class="sai-typing" hidden>${escapeHtml(cfg.botName)} is typing…</div>
      <form class="sai-form">
        <input class="sai-input" placeholder="${escapeHtml(cfg.placeholder)}" maxlength="2000" />
        <button class="sai-send" type="submit">Send</button>
      </form>
      <div class="sai-footer">Powered by Support AI</div>
    </div>
    <button class="sai-bubble" aria-label="Open chat">💬</button>
  `;

  document.body.appendChild(root);

  const panel = root.querySelector(".sai-panel") as HTMLDivElement;
  const bubble = root.querySelector(".sai-bubble") as HTMLButtonElement;
  const messagesEl = root.querySelector(".sai-messages") as HTMLDivElement;
  const typingEl = root.querySelector(".sai-typing") as HTMLDivElement;
  const form = root.querySelector(".sai-form") as HTMLFormElement;
  const input = root.querySelector(".sai-input") as HTMLInputElement;

  const open = () => { panel.classList.add("sai-open"); input.focus(); };
  const close = () => panel.classList.remove("sai-open");
  const toggle = () => panel.classList.toggle("sai-open");

  bubble.addEventListener("click", toggle);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    onSend(text);
  });

  const appendMessage = (msg: ChatMessage) => {
    const wrapper = document.createElement("div");
    wrapper.className = "sai-msg " + (msg.role === "user" ? "user" : "bot");
    const bubbleDiv = document.createElement("div");
    bubbleDiv.className = "sai-bubble-msg";
    bubbleDiv.textContent = msg.content; // textContent → safe from XSS
    wrapper.appendChild(bubbleDiv);
    messagesEl.appendChild(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const setTyping = (t: boolean) => { typingEl.hidden = !t; };
  const setError = (text: string | null) => {
    let errEl = root.querySelector(".sai-error") as HTMLDivElement | null;
    if (text) {
      if (!errEl) {
        errEl = document.createElement("div");
        errEl.className = "sai-error";
        errEl.style.cssText = "color:#DC2626;font-size:12px;padding:0 16px 8px";
        typingEl.before(errEl);
      }
      errEl.textContent = text;
    } else if (errEl) errEl.remove();
  };

  // Welcome message
  appendMessage({
    id: "welcome", role: "assistant",
    content: cfg.welcomeMessage,
    createdAt: new Date().toISOString(),
  });

  return { open, close, toggle, appendMessage, setTyping, setError };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  } as Record<string, string>)[c]!);
}
```

## Entry point

```ts
// src/index.ts
import { fetchConfig, fetchSession, postMessage } from "./api";
import { mount } from "./ui";
import { getSessionId } from "./state";

(async () => {
  if ((window as any).__SUPPORT_AI_LOADED__) return;
  (window as any).__SUPPORT_AI_LOADED__ = true;

  const script = (document.currentScript
    ?? document.querySelector('script[data-widget-id]')) as HTMLScriptElement | null;
  if (!script) return;

  const publicKey = script.getAttribute("data-widget-id");
  if (!publicKey) return console.warn("[support-ai] missing data-widget-id");

  let cfg;
  try {
    cfg = await fetchConfig(publicKey);
  } catch (e) {
    console.warn("[support-ai] widget config failed", e);
    return;
  }

  const sessionId = getSessionId();
  const ui = mount(cfg, async (text) => {
    ui.appendMessage({ id: "tmp-" + Date.now(), role: "user", content: text, createdAt: new Date().toISOString() });
    ui.setError(null);
    ui.setTyping(true);
    try {
      const reply = await postMessage(publicKey, sessionId, text);
      ui.setTyping(false);
      ui.appendMessage(reply);
    } catch (err) {
      ui.setTyping(false);
      const code = (err as Error).message;
      const friendly =
        code === "AI_SERVICE_BUSY" ? "Our AI is busy. Please retry in a moment."
        : code === "AI_TIMEOUT" ? "Our AI took too long to respond."
        : code === "ORIGIN_NOT_ALLOWED" ? "This widget is not allowed on this site."
        : "Couldn't send your message. Please try again.";
      ui.setError(friendly);
    }
  });

  // Restore previous session messages
  try {
    const { messages } = await fetchSession(publicKey, sessionId);
    if (messages.length > 0) {
      // Wipe welcome — we'll show history instead
      const m = document.querySelectorAll(".sai-msg");
      m.forEach((el) => el.remove());
      messages.forEach((msg) => ui.appendMessage(msg));
    }
  } catch { /* ignore */ }
})();
```

## How it's served

After `pnpm --filter widget build`:
- `packages/widget/dist/widget.js` exists
- Build script copies it to `apps/web/public/widget.js`
- It is served at `http://localhost:3000/widget.js` (and `https://app.support-ai.com/widget.js` in prod)
- Already CORS-friendly thanks to `next.config.mjs` (step 04)

## Size budget

- Target: **< 10 KB gzipped**
- Vanilla TS + esbuild + minify usually lands ~5–7 KB
- If we add markdown rendering, image avatars, etc. — re-check the budget

## Future enhancements (post-MVP)

- Streaming responses via SSE/`fetch` ReadableStream
- File attachments (images)
- Pre-chat form (name/email capture)
- Quick-reply suggestion chips
- Sound notification on bot reply
- Light/dark mode auto-detect
- I18n for built-in strings ("Send", "Powered by…")
- Real-time agent takeover via WebSocket

## Acceptance criteria

- [ ] `pnpm --filter widget build` produces `dist/widget.js`
- [ ] Loading `<script src=".../widget.js" data-widget-id="..." async>` on any HTML page renders the bubble
- [ ] Opening the bubble shows the welcome message
- [ ] Sending a message gets an AI reply within 5 seconds
- [ ] Reloading the page preserves the conversation (localStorage sessionId)
- [ ] Bundle size < 10 KB gzipped
- [ ] No console errors on any modern browser

## Next

→ [30 – API Endpoints Reference](./30-api-endpoints-reference.md)
