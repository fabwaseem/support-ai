const VISITOR_KEY = "support-ai:visitor";
const OPEN_KEY = "support-ai:open";

function uuid(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getVisitorId(publicKey: string): string {
  const key = `${VISITOR_KEY}:${publicKey}`;
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const fresh = uuid();
    localStorage.setItem(key, fresh);
    return fresh;
  } catch {
    return uuid();
  }
}

export function getOpenState(publicKey: string): boolean {
  try {
    return localStorage.getItem(`${OPEN_KEY}:${publicKey}`) === "1";
  } catch {
    return false;
  }
}

export function setOpenState(publicKey: string, open: boolean): void {
  try {
    localStorage.setItem(`${OPEN_KEY}:${publicKey}`, open ? "1" : "0");
  } catch {
    // ignore
  }
}

export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - then);
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
