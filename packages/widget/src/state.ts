const SESSION_KEY = "support-ai:session";
const OPEN_KEY = "support-ai:open";

function uuid(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getSessionId(publicKey: string): string {
  const key = `${SESSION_KEY}:${publicKey}`;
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
