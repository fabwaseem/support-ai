const BLOCKED =
  /@import|javascript:|expression\s*\(|behavior\s*:|binding\s*:|<\/style|<script/i;

export function sanitizeCustomCss(css: string | undefined | null): string {
  const trimmed = (css ?? "").trim().slice(0, 8000);
  if (!trimmed || BLOCKED.test(trimmed)) return "";
  return trimmed;
}
