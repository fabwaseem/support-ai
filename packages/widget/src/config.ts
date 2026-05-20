/** Inlined at build time via esbuild `define`. */
declare const __SUPPORT_AI_API_URL__: string;

export function getApiUrl(): string {
  if (typeof __SUPPORT_AI_API_URL__ === "string" && __SUPPORT_AI_API_URL__) {
    return __SUPPORT_AI_API_URL__;
  }
  return "";
}
