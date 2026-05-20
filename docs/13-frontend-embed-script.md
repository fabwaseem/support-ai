# 13 – Frontend: Embed Script Generator

## Goal

Give the user a copy-pasteable snippet they drop into their website to load the chat widget. The snippet must work for **every popular stack** — generate the right code per framework on the install page.

## Route

```
/companies/[companyId]/widgets/[widgetId]/install
```

## The base snippet

For plain HTML, this single line is everything:

```html
<script
  src="https://app.support-ai.com/widget.js"
  data-widget-id="WIDGET_PUBLIC_KEY_HERE"
  async
></script>
```

Why this shape:
- One file (`widget.js`), heavily cached on the CDN
- `data-widget-id` configures the widget; the script reads it from `document.currentScript`
- No SDK, no NPM package, no init function

## Page UI

```
PageHeader: "Install"
─────────────────────────────────
Card 1: "Add to your site"
  - 3 numbered steps
  - Code block with copy button
  - "Send to developer" button (mailto: with the snippet)
─────────────────────────────────
Card 2: "Choose your framework"
  - Tabs: HTML · Next.js · React (Vite) · Vue · Nuxt · WordPress · Shopify · Wix · Webflow · Custom
  - Each tab renders a tailored snippet + instructions
  - Copy button on every snippet
─────────────────────────────────
Card 3: "Verify installation"
  - Input: paste your site URL
  - Button: "Check installation"
  - Shows green check if widget detected, error otherwise
─────────────────────────────────
Card 4: "Security tip" (Alert)
  - Reminds user to set Allowed Origins in Customize tab
```

## Snippet generator helper

```ts
// src/lib/embed-snippets.ts
type Args = { publicKey: string; appUrl: string };

export const snippets = {
  html: ({ publicKey, appUrl }: Args) =>
`<!-- Paste before </body> or inside <head> -->
<script
  src="${appUrl}/widget.js"
  data-widget-id="${publicKey}"
  async
></script>`,

  nextjsApp: ({ publicKey, appUrl }: Args) =>
`// app/layout.tsx  (Next.js App Router)
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="${appUrl}/widget.js"
          data-widget-id="${publicKey}"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}`,

  nextjsPages: ({ publicKey, appUrl }: Args) =>
`// pages/_app.tsx  (Next.js Pages Router)
import Script from "next/script";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <Script
        src="${appUrl}/widget.js"
        data-widget-id="${publicKey}"
        strategy="afterInteractive"
      />
    </>
  );
}`,

  reactVite: ({ publicKey, appUrl }: Args) =>
`// src/App.tsx  (React + Vite or CRA)
import { useEffect } from "react";

export default function App() {
  useEffect(() => {
    if (document.getElementById("support-ai-widget")) return;
    const s = document.createElement("script");
    s.id = "support-ai-widget";
    s.src = "${appUrl}/widget.js";
    s.async = true;
    s.dataset.widgetId = "${publicKey}";
    document.body.appendChild(s);
  }, []);

  return <YourApp />;
}`,

  vue: ({ publicKey, appUrl }: Args) =>
`<!-- src/App.vue  (Vue 3) -->
<script setup lang="ts">
import { onMounted } from "vue";

onMounted(() => {
  if (document.getElementById("support-ai-widget")) return;
  const s = document.createElement("script");
  s.id = "support-ai-widget";
  s.src = "${appUrl}/widget.js";
  s.async = true;
  s.dataset.widgetId = "${publicKey}";
  document.body.appendChild(s);
});
</script>

<template>
  <YourApp />
</template>`,

  nuxt: ({ publicKey, appUrl }: Args) =>
`// nuxt.config.ts
export default defineNuxtConfig({
  app: {
    head: {
      script: [
        {
          src: "${appUrl}/widget.js",
          async: true,
          "data-widget-id": "${publicKey}",
        },
      ],
    },
  },
});`,

  svelteKit: ({ publicKey, appUrl }: Args) =>
`<!-- src/app.html  (SvelteKit) -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    %sveltekit.head%
    <script
      src="${appUrl}/widget.js"
      data-widget-id="${publicKey}"
      async
    ></script>
  </head>
  <body data-sveltekit-preload-data="hover">
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>`,

  astro: ({ publicKey, appUrl }: Args) =>
`---
// src/layouts/Layout.astro
---
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <script
      is:inline
      src="${appUrl}/widget.js"
      data-widget-id="${publicKey}"
      async
    ></script>
  </head>
  <body>
    <slot />
  </body>
</html>`,

  wordpress: ({ publicKey, appUrl }: Args) =>
`<!--
  WordPress install options (pick one):

  1) Theme editor:
     Appearance → Theme File Editor → header.php
     Paste this just before </head>:

  2) Plugin (recommended):
     Install "WPCode" (or "Insert Headers and Footers")
     Header → paste below → Save
-->
<script
  src="${appUrl}/widget.js"
  data-widget-id="${publicKey}"
  async
></script>`,

  shopify: ({ publicKey, appUrl }: Args) =>
`{%- comment -%}
  Shopify install:
    Admin → Online Store → Themes → ⋯ → Edit code → theme.liquid
    Paste just before </body>:
{%- endcomment -%}
<script
  src="${appUrl}/widget.js"
  data-widget-id="${publicKey}"
  async
></script>`,

  wix: ({ publicKey, appUrl }: Args) =>
`<!--
  Wix install:
    Settings → Custom Code → + Add Custom Code
    Place code in: Body - end
    Apply to: All pages
    Paste:
-->
<script
  src="${appUrl}/widget.js"
  data-widget-id="${publicKey}"
  async
></script>`,

  webflow: ({ publicKey, appUrl }: Args) =>
`<!--
  Webflow install:
    Project Settings → Custom Code → Footer Code
    Paste:
-->
<script
  src="${appUrl}/widget.js"
  data-widget-id="${publicKey}"
  async
></script>`,

  gtm: ({ publicKey, appUrl }: Args) =>
`<!--
  Google Tag Manager install:
    Tags → New → Custom HTML
    Trigger: All Pages
    Paste:
-->
<script
  src="${appUrl}/widget.js"
  data-widget-id="${publicKey}"
  async
></script>`,
};
```

## Tabs UI

Render the framework picker using shadcn `Tabs`. Each tab uses a reusable `CodeSnippet` component (below) showing the right string from `snippets`.

```tsx
"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeSnippet } from "@/components/widgets/code-snippet";
import { snippets } from "@/lib/embed-snippets";
import { env } from "@/lib/env";

export function FrameworkSnippets({ publicKey }: { publicKey: string }) {
  const args = { publicKey, appUrl: env.NEXT_PUBLIC_APP_URL };

  return (
    <Tabs defaultValue="html" className="w-full">
      <TabsList className="flex flex-wrap">
        <TabsTrigger value="html">HTML</TabsTrigger>
        <TabsTrigger value="nextjs-app">Next.js (App)</TabsTrigger>
        <TabsTrigger value="nextjs-pages">Next.js (Pages)</TabsTrigger>
        <TabsTrigger value="react">React</TabsTrigger>
        <TabsTrigger value="vue">Vue</TabsTrigger>
        <TabsTrigger value="nuxt">Nuxt</TabsTrigger>
        <TabsTrigger value="sveltekit">SvelteKit</TabsTrigger>
        <TabsTrigger value="astro">Astro</TabsTrigger>
        <TabsTrigger value="wordpress">WordPress</TabsTrigger>
        <TabsTrigger value="shopify">Shopify</TabsTrigger>
        <TabsTrigger value="wix">Wix</TabsTrigger>
        <TabsTrigger value="webflow">Webflow</TabsTrigger>
        <TabsTrigger value="gtm">GTM</TabsTrigger>
      </TabsList>

      <TabsContent value="html">
        <CodeSnippet language="html" code={snippets.html(args)} />
      </TabsContent>
      <TabsContent value="nextjs-app">
        <CodeSnippet language="tsx" code={snippets.nextjsApp(args)} />
      </TabsContent>
      <TabsContent value="nextjs-pages">
        <CodeSnippet language="tsx" code={snippets.nextjsPages(args)} />
      </TabsContent>
      <TabsContent value="react">
        <CodeSnippet language="tsx" code={snippets.reactVite(args)} />
      </TabsContent>
      <TabsContent value="vue">
        <CodeSnippet language="vue" code={snippets.vue(args)} />
      </TabsContent>
      <TabsContent value="nuxt">
        <CodeSnippet language="ts" code={snippets.nuxt(args)} />
      </TabsContent>
      <TabsContent value="sveltekit">
        <CodeSnippet language="html" code={snippets.svelteKit(args)} />
      </TabsContent>
      <TabsContent value="astro">
        <CodeSnippet language="astro" code={snippets.astro(args)} />
      </TabsContent>
      <TabsContent value="wordpress">
        <CodeSnippet language="html" code={snippets.wordpress(args)} />
      </TabsContent>
      <TabsContent value="shopify">
        <CodeSnippet language="liquid" code={snippets.shopify(args)} />
      </TabsContent>
      <TabsContent value="wix">
        <CodeSnippet language="html" code={snippets.wix(args)} />
      </TabsContent>
      <TabsContent value="webflow">
        <CodeSnippet language="html" code={snippets.webflow(args)} />
      </TabsContent>
      <TabsContent value="gtm">
        <CodeSnippet language="html" code={snippets.gtm(args)} />
      </TabsContent>
    </Tabs>
  );
}
```

## Reusable `CodeSnippet` with copy button

```tsx
// components/widgets/code-snippet.tsx
"use client";
import { useState } from "react";
import { Check, Copy } from "@/lib/icons";
import { Button } from "@/components/ui/button";

export function CodeSnippet({ code, language = "html" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-md bg-zinc-950 p-4 text-sm text-zinc-100">
        <code className={`language-${language}`}>{code}</code>
      </pre>
      <Button
        size="sm"
        variant="secondary"
        className="absolute right-2 top-2"
        onClick={copy}
      >
        {copied ? <Check className="mr-1 size-4" /> : <Copy className="mr-1 size-4" />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
```

Syntax highlighting can be added later with `shiki` (server-side, zero JS runtime). For MVP, monospace is fine.

## "Verify installation"

```ts
async function verify(widgetId: string, url: string) {
  const { data } = await api.post(`/v1/widgets/${widgetId}/verify`, { url });
  return data; // { installed: boolean, finalUrl?: string, statusCode?: number, error?: string }
}
```

The backend route is documented in [25 – Widgets Module](./25-backend-widgets-module.md). It fetches the URL server-side and looks for the script tag with the right `data-widget-id`. It refuses localhost / private IPs to prevent SSRF.

## CSP cheatsheet for end users

If a customer has a strict Content Security Policy on their site, give them this snippet on the install page:

```
Content-Security-Policy:
  script-src 'self' https://app.support-ai.com;
  connect-src 'self' https://app.support-ai.com;
  style-src 'self' 'unsafe-inline';
```

## Security tip shown to the user

Below the snippet, an `Alert` reads:

> **Tip:** add your domain(s) to **Allowed origins** on the *Customize* tab. This prevents others from embedding your widget on their site and burning your AI quota.

## Acceptance criteria

- [ ] Each framework tab shows its tailored snippet with the right `publicKey`
- [ ] Copy buttons copy and show "Copied"
- [ ] Snippets render correctly for Next.js (both routers), Vue, Nuxt, SvelteKit, Astro, WordPress, Shopify, Wix, Webflow, GTM
- [ ] Verify-installation button hits `/v1/widgets/:id/verify` and surfaces a result
- [ ] Allowed-origins reminder is visible

## Next (we're done with frontend ✨)

→ [14 – NestJS Setup](./14-backend-nestjs-setup.md)
