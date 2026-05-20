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
