"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeSnippet } from "@/components/widgets/code-snippet";
import { snippets } from "@/lib/embed-snippets";
import { env } from "@/lib/env";

export function FrameworkSnippets({ publicKey }: { publicKey: string }) {
  const args = { publicKey, appUrl: env.NEXT_PUBLIC_APP_URL };

  return (
    <Tabs defaultValue="html" className="w-full">
      <TabsList className="h-auto flex-wrap">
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
