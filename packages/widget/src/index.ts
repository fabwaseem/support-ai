import { fetchConfig } from "./api";
import { mount, mountPreview } from "./ui";

const widgetApi = { mountPreview };
export { mountPreview };

if (typeof globalThis !== "undefined") {
  (
    globalThis as typeof globalThis & {
      SupportAIWidget: typeof widgetApi;
    }
  ).SupportAIWidget = widgetApi;
}

export type { WidgetInstanceHandle } from "./ui";
export type { WidgetConfig } from "./types";

function readKey(): string | null {
  const current = document.currentScript as HTMLScriptElement | null;
  const id = current?.getAttribute("data-widget-id");
  if (id) return id;

  const tagged = document.querySelector<HTMLScriptElement>(
    "script[data-widget-id]",
  );
  return tagged?.getAttribute("data-widget-id") ?? null;
}

async function boot(): Promise<void> {
  const key = readKey();
  if (!key || key === "WIDGET_PUBLIC_KEY_HERE") return;

  let config;
  try {
    config = await fetchConfig(key);
  } catch {
    return;
  }

  mount(key, { initialConfig: config });
}

function scheduleBoot(): void {
  void boot();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", scheduleBoot, { once: true });
} else {
  scheduleBoot();
}
