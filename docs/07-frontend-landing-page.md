# 07 – Frontend: Landing Page

## Goal

Build a clean, modern marketing landing page at `/` that explains the product and pushes users to **Sign up**.

The landing page is **server-rendered** (no `"use client"`), uses shadcn primitives and Lucide icons.

## Route structure

```
src/app/(marketing)/
├── layout.tsx        # Public header + footer
├── page.tsx          # Landing
├── pricing/page.tsx  # (stub for MVP, single tier)
└── components/
    ├── site-header.tsx
    ├── site-footer.tsx
    ├── hero.tsx
    ├── features.tsx
    ├── how-it-works.tsx
    ├── cta.tsx
    └── widget-preview.tsx   # Static mock of the chat bubble
```

## Layout (`(marketing)/layout.tsx`)

```tsx
import { SiteHeader } from "./components/site-header";
import { SiteFooter } from "./components/site-footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
```

## Header

- Logo (text "Support AI" with `Bot` icon) on the left
- Links: Features, Pricing, Docs (placeholder)
- Right side: **Log in** (ghost button) and **Get started** (primary button)
- Sticky, blurred background on scroll

```tsx
// components/site-header.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Bot } from "@/lib/icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Bot className="size-6" />
          Support AI
        </Link>
        <nav className="hidden gap-6 text-sm md:flex">
          <Link href="#features" className="text-muted-foreground hover:text-foreground">Features</Link>
          <Link href="/pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link>
          <Link href="/docs" className="text-muted-foreground hover:text-foreground">Docs</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild><Link href="/login">Log in</Link></Button>
          <Button asChild><Link href="/signup">Get started</Link></Button>
        </div>
      </div>
    </header>
  );
}
```

## Hero section

- Big headline (60–72 px on desktop)
- One-sentence sub-headline
- Two CTAs: **Start free** (primary) and **See it live** (secondary, scrolls to preview)
- Trust line: "No credit card required · 14-day free trial"
- Right side: a **mock chat widget preview** that looks like the real product

Example copy:

> **The AI support agent that fits in one script tag.**
> Add a smart, branded chat bubble to your website in 60 seconds. Trained on your content, powered by GPT-4o.

## Features section

3-column grid of feature cards. Use `Card` from shadcn and Lucide icons.

| Icon | Title | Body |
|---|---|---|
| `Sparkles` | Powered by GPT-4o | Industry-leading AI answers visitors 24/7 |
| `Code` | One-line install | Paste a `<script>` tag — no SDK, no build step |
| `Palette` | Fully branded | Match your colors, position, and welcome message |
| `MessagesSquare` | Every chat saved | Read transcripts, learn from real questions |
| `Building2` | Multi-site | Manage multiple companies and widgets from one dashboard |
| `Settings` | Your prompts, your rules | Define the AI's tone and what it can/can't say |

## How it works section

Numbered list (3 steps), each with an illustration or screenshot placeholder:

1. **Create a widget** – pick a name, color, and welcome message
2. **Paste the script** – drop one `<script>` tag into your site's HTML
3. **Start chatting** – your visitors see the bubble, the AI handles the rest

## Pricing strip (MVP placeholder)

For the MVP we ship a single tier card:

> **Free during beta** – Unlimited widgets, 500 messages/month included. Pricing announced before launch.

Full pricing page can come later.

## CTA section

Full-width band, primary background:

> **Ready to deflect 60% of your support tickets?**
> [Get started — it's free]

## Footer

- Columns: Product (Features, Pricing, Docs), Company (About, Contact), Legal (Privacy, Terms)
- Bottom row: © {year} Support AI · social links
- Icons via Lucide where applicable

## Responsive notes

- Mobile (`<768px`): single column, hamburger nav (use `Sheet` component for the drawer)
- Tablet (`<1024px`): 2-column feature grid
- Desktop (`>=1024px`): 3-column grid, side-by-side hero

## SEO

Per-page metadata in `page.tsx`:

```ts
export const metadata = {
  title: "Support AI – AI chat widget for your website",
  description: "Add a branded GPT-4o chat bubble to any site with a single script tag.",
  openGraph: { /* ... */ },
};
```

## Acceptance criteria

- [ ] `/` renders the landing page with hero, features, how-it-works, CTA, footer
- [ ] Header is sticky and blurs on scroll
- [ ] Mobile nav works (Sheet drawer)
- [ ] All buttons link to `/signup` or `/login`
- [ ] Lighthouse score >= 95 on desktop

## Next

→ [08 – Authentication](./08-frontend-authentication.md)
