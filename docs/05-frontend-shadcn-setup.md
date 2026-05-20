# 05 – Frontend: shadcn/ui Setup (Tailwind v4)

## What's different in v4

Tailwind v4 ships **CSS-first configuration**:

- **No** `tailwind.config.ts` (or `.js`)
- Theme tokens live in `src/app/globals.css` inside an `@theme { … }` block
- One import line: `@import "tailwindcss";`
- PostCSS plugin is `@tailwindcss/postcss` (already installed by `create-next-app`)
- For class-based dark mode, override the `dark` variant with `@custom-variant`
- Animations: use `tw-animate-css` instead of the v3 `tailwindcss-animate` plugin

shadcn supports v4 out of the box. The CLI writes a v4-compatible `globals.css`.

## Step 1 – Init shadcn via CLI

From `apps/web/` (or `--filter web` from the repo root):

```bash
pnpm --filter web dlx shadcn@latest init
```

Answer the prompts:
- **Style**: New York
- **Base color**: Slate (or Neutral)
- **CSS variables**: Yes

The CLI will:
- Create `components.json`
- Write `src/lib/utils.ts` with the `cn()` helper
- **Replace** `src/app/globals.css` with a v4-ready file containing `@import "tailwindcss"`, `@theme`, and the shadcn CSS variables
- Install `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css`

> If you previously had a `tailwind.config.ts` from `create-next-app`, **delete it**. v4 doesn't use it.

## Step 2 – `src/app/globals.css` (what shadcn produces)

Shape will look roughly like this (the CLI handles it, just for reference):

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --font-sans: var(--font-sans);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* … remaining dark overrides … */
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
}
```

Key differences from v3:
- `@import "tailwindcss"` replaces `@tailwind base/components/utilities`
- Theme tokens are CSS custom properties under `@theme inline { … }`
- Colors use OKLCH for wider gamut
- `@custom-variant dark` replaces `darkMode: "class"` config
- `tw-animate-css` replaces `tailwindcss-animate` plugin

## Step 3 – PostCSS config

`apps/web/postcss.config.mjs` was created by `create-next-app`. It should look like:

```js
const config = {
  plugins: ["@tailwindcss/postcss"],
};

export default config;
```

That's all. No `autoprefixer`, no `tailwindcss/nesting` — v4 handles both internally.

## Step 4 – Add components via CLI

Every component we need for the MVP, in one batch:

```bash
pnpm --filter web dlx shadcn@latest add \
  button input label textarea card dialog \
  dropdown-menu sheet table tabs sonner \
  avatar badge separator skeleton \
  form select switch tooltip \
  alert alert-dialog popover scroll-area \
  slider radio-group
```

> **Always add components via CLI** — don't copy-paste. The CLI keeps them in sync with the latest shadcn templates and registers them in `components.json`.

This drops files into `src/components/ui/`. They are **yours** — modify freely. Sonner is added as a shadcn component too (it wraps the toast API).

## Step 5 – Theme provider (already in `Providers`)

We already set this up in step 04's `providers.tsx`:

```tsx
<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
  …
</ThemeProvider>
```

Combined with the `@custom-variant dark (&:where(.dark, .dark *))` rule in `globals.css`, toggling `class="dark"` on `<html>` switches the palette.

## Step 6 – Verify `cn()`

`src/lib/utils.ts` (written by shadcn):

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

## Adding more components later

Anytime you need a new shadcn primitive:

```bash
pnpm --filter web dlx shadcn@latest add <component>
```

E.g. `pnpm --filter web dlx shadcn@latest add command` for the command palette.

## Component usage convention

- Import from `@/components/ui/button` etc., never from a global barrel.
- Compose larger pieces in `src/components/marketing/`, `src/components/dashboard/`, `src/components/widgets/`.
- For variants, extend with `cva` in the same file as the component.
- Pages stay server components by default; mark client interactivity with `"use client"`.

## Components per feature (preview)

| Feature | Components |
|---|---|
| Landing page | `Button`, `Card`, `Badge` |
| Auth | `Button`, `Card` (Better Auth provides forms — see step 08) |
| Dashboard shell | `Sheet`, `DropdownMenu`, `Avatar`, `Separator` |
| Companies list | `Table`, `Button`, `Dialog` + custom `EmptyState` |
| Widget create/edit | `Form`, `Input`, `Textarea`, `Select`, `Switch`, `Tabs`, `Slider`, `RadioGroup` |
| Widget customize | `Input`, `Popover` (color picker), live preview |
| Embed script page | `Card`, `Tabs` (framework guides), `Tooltip` |
| Conversations | `Table`, `Sheet`, `ScrollArea` |

## Acceptance criteria

- [ ] `components.json` exists at `apps/web/components.json`
- [ ] `globals.css` contains `@import "tailwindcss"` and `@theme inline { … }`
- [ ] No `tailwind.config.ts` file in the project
- [ ] At least `<Button>` renders
- [ ] Adding/removing `dark` class on `<html>` swaps the palette
- [ ] Sonner toasts appear (mounted via `<Toaster />` in `Providers`)

## Next

→ [06 – Lucide React Icons](./06-frontend-lucide-icons.md)
