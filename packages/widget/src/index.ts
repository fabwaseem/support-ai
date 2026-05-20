import { mount } from "./ui";

function readKey(): string | null {
  const current = document.currentScript as HTMLScriptElement | null;
  const id = current?.getAttribute("data-widget-id");
  if (id) return id;

  const tagged = document.querySelector<HTMLScriptElement>(
    "script[data-widget-id]",
  );
  return tagged?.getAttribute("data-widget-id") ?? null;
}

function boot(): void {
  const key = readKey();
  if (!key || key === "WIDGET_PUBLIC_KEY_HERE") return;
  mount(key);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
