# 04 – Frontend: Next.js Setup

## Goal

Bootstrap the Next.js project inside `apps/web/` using the **CLI** (not by hand-editing package.json). Latest Next.js 15 + React 19 + TypeScript + Tailwind v4 + ESLint.

> **Rule**: every package/version on this project is added via CLI commands. Don't pin versions by editing JSON.

## Step 1 – Scaffold via `create-next-app`

From the **repo root**:

```bash
pnpm dlx create-next-app@latest apps/web \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-pnpm \
  --turbopack
```

Flag meanings:
- `--typescript` – TS
- `--tailwind` – installs Tailwind v4 (the default in current `create-next-app`)
- `--eslint` – ESLint
- `--app` – App Router (default)
- `--src-dir` – everything under `src/`
- `--import-alias "@/*"` – clean imports
- `--use-pnpm` – uses pnpm
- `--turbopack` – Turbopack for `next dev` (stable in 15+)

This installs the latest of everything — Next 15.x, React 19.x, Tailwind v4.x, TypeScript 5.x.

## Step 2 – Wire into pnpm workspace

`create-next-app` may create a local lockfile. From the repo root:

```bash
# Remove the local lockfile so the root one owns deps
rm apps/web/pnpm-lock.yaml 2>/dev/null || del apps\web\pnpm-lock.yaml

# Re-install from root to pull web into the workspace
pnpm install
```

## Step 3 – Update `apps/web/package.json` scripts

```json
{
  "name": "web",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start -p 3000",
    "lint": "next lint",
    "typecheck": "tsc --noEmit"
  }
}
```

## Step 4 – `next.config.ts`

`create-next-app` now produces a TS config. Edit `apps/web/next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Better Auth needs to resolve its own modules without being bundled by Next:
  serverExternalPackages: ["better-auth"],
  experimental: {
    typedRoutes: true,
  },
  async headers() {
    return [
      {
        source: "/widget.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=300" },
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

## Step 5 – Add the extra dependencies via CLI

```bash
pnpm --filter web add \
  lucide-react \
  zod react-hook-form @hookform/resolvers \
  sonner next-themes \
  @tanstack/react-query \
  axios date-fns
```

## Step 6 – Strict TypeScript (already configured by create-next-app)

`apps/web/tsconfig.json` after scaffold already has `"strict": true`. Add one more guard:

```json
{
  "compilerOptions": {
    "noUncheckedIndexedAccess": true
  }
}
```

## Step 7 – `app/layout.tsx` (already created)

`create-next-app` produces a starter `layout.tsx`. Replace it with our shell:

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Support AI",
  description: "AI chat widget for any website",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

## Step 8 – Validated env (`src/lib/env.ts`)

```ts
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});
```

## Step 9 – Axios instance (`src/lib/api.ts`)

```ts
import axios from "axios";
import { env } from "./env";

export const api = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // include Better Auth cookie when calling NestJS
});
```

> The dashboard talks to NestJS using the Better Auth session **cookie** directly (NestJS reads the cookie and validates against the shared `session` table). No JWT in `Authorization` header needed for dashboard ↔ NestJS calls.
>
> The **public widget** talks to NestJS without cookies (different origin) — it only sends the `widgetPublicKey`.

## Step 10 – React Query provider (`src/app/providers.tsx`)

```tsx
"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
  }));
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={client}>
        {children}
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
```

## Step 11 – Verify

```bash
pnpm --filter web dev
```

Visit http://localhost:3000 — Next.js' default page renders. We'll replace it in step 07.

## Acceptance criteria

- [ ] `pnpm --filter web dev` boots without warnings (Turbopack ok)
- [ ] `pnpm --filter web typecheck` passes
- [ ] React Query devtools (optional) render in dev mode
- [ ] `next.config.ts` includes `serverExternalPackages: ["better-auth"]`

## Next

→ [05 – shadcn/ui Setup (Tailwind v4)](./05-frontend-shadcn-setup.md)
