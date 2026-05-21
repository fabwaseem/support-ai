import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");

function readApiUrlFromEnvFile(path: string): string | null {
  if (!existsSync(path)) return null;
  const text = readFileSync(path, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = /^(?:NEXT_PUBLIC_API_URL|API_URL)\s*=\s*(.+)$/.exec(trimmed);
    if (!match?.[1]) continue;
    const value = match[1].trim().replace(/^["']|["']$/g, "");
    if (value) return value;
  }
  return null;
}

function resolveApiUrl(): string {
  if (process.env.WIDGET_API_URL) return process.env.WIDGET_API_URL;
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (process.env.API_URL) return process.env.API_URL;

  const fromWebEnv =
    readApiUrlFromEnvFile(resolve(repoRoot, "apps/web/.env.local")) ??
    readApiUrlFromEnvFile(resolve(repoRoot, "apps/web/.env"));

  if (fromWebEnv) return fromWebEnv;

  return "http://localhost:4000";
}

const apiUrl = resolveApiUrl();

const distDir = resolve(here, "dist");
const distFile = resolve(distDir, "widget.js");
const publicTarget = resolve(repoRoot, "apps", "web", "public", "widget.js");

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

await esbuild.build({
  entryPoints: [resolve(here, "src", "index.ts")],
  bundle: true,
  format: "iife",
  globalName: "SupportAIWidget",
  minify: true,
  sourcemap: false,
  target: ["es2020"],
  outfile: distFile,
  loader: { ".svg": "text" },
  define: {
    __SUPPORT_AI_API_URL__: JSON.stringify(apiUrl),
  },
});

copyFileSync(distFile, publicTarget);
console.log(`widget.js built (${apiUrl}) and copied to apps/web/public/widget.js`);
