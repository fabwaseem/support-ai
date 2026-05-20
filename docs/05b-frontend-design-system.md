# 05b – Frontend: Design System & Theming

## Goal

Lock in a **robust, opinionated design system** with first-class **light + dark mode**, before we build any feature pages. Every page in the dashboard, marketing site, and embeddable widget must look like it came out of the same studio.

This doc extends what `shadcn init` produced (step 05) with the project's brand identity, full token catalog, motion, density, and accessibility rules.

> Read this **after** step 05 and **before** building landing/auth/dashboard pages (steps 07+). Re-open it whenever you create a new component.

## Design philosophy

| Principle | What it means in practice |
|---|---|
| **Calm, not loud** | Generous whitespace, neutral backgrounds, color used sparingly to draw attention. |
| **Content first** | Type and data hierarchy beats decoration. Avoid gradients, busy patterns. |
| **Crisp edges** | Sharp typography (Inter), subtle borders (1px), small radii (8–12px). |
| **One accent color** | The brand violet. Everything else lives on a neutral gray scale. |
| **Dark mode is first class** | Designed at the same time as light mode, not bolted on. Contrast ratios verified for both. |
| **Motion is meaningful** | Subtle, fast (120–200 ms), only on interaction. No decorative loops. |
| **WCAG AA minimum** | All text/icon pairs hit ≥ 4.5:1 (normal) or ≥ 3:1 (large) on their background. |

Visual references for tone: Linear, Vercel dashboard, Stripe docs, Resend, Plain.

## Color system (Tailwind v4, CSS-first)

All tokens live in `apps/web/src/app/globals.css` under `@theme inline { ... }` and matching `:root` / `.dark` blocks. **Never** add design tokens in component files.

### Token layers

1. **Primitives** — raw color scale (`--neutral-50` … `--neutral-950`, `--violet-50` … `--violet-950`, …)
2. **Semantic tokens** — what shadcn uses (`--background`, `--foreground`, `--primary`, `--muted`, `--ring`, …)
3. **Functional tokens** — feedback states (`--success`, `--warning`, `--info`, `--destructive`)

Component code only references **semantic** and **functional** tokens via Tailwind classes (`bg-background`, `text-primary-foreground`, `bg-destructive`). Primitives stay invisible to consumers — that's the "color locking" the design system enforces.

### Brand color

The brand is **Violet 600** (light) / **Violet 500** (dark). It's the only saturated color used for interactive primary actions (buttons, links, focus rings, the widget bubble default).

### Full `globals.css` block

Replace the file shadcn produced with this superset:

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:where(.dark, .dark *));

/* ─────────────────────────────────────────────────────────
   Layer 1 — Primitives (raw scales, OKLCH)
   ───────────────────────────────────────────────────────── */
:root {
  /* Neutral (cool gray, slate-leaning) */
  --neutral-50:  oklch(0.985 0    0);
  --neutral-100: oklch(0.965 0    0);
  --neutral-200: oklch(0.922 0    0);
  --neutral-300: oklch(0.860 0    0);
  --neutral-400: oklch(0.708 0    0);
  --neutral-500: oklch(0.556 0    0);
  --neutral-600: oklch(0.439 0    0);
  --neutral-700: oklch(0.371 0    0);
  --neutral-800: oklch(0.269 0    0);
  --neutral-900: oklch(0.205 0    0);
  --neutral-950: oklch(0.145 0    0);

  /* Brand — Violet */
  --violet-50:   oklch(0.974 0.014 308.30);
  --violet-100:  oklch(0.946 0.033 307.17);
  --violet-200:  oklch(0.902 0.063 306.70);
  --violet-300:  oklch(0.825 0.110 305.50);
  --violet-400:  oklch(0.714 0.165 305.41);
  --violet-500:  oklch(0.606 0.250 292.85);
  --violet-600:  oklch(0.541 0.281 293.01);
  --violet-700:  oklch(0.491 0.270 292.58);
  --violet-800:  oklch(0.432 0.232 292.76);
  --violet-900:  oklch(0.380 0.189 293.74);
  --violet-950:  oklch(0.283 0.141 291.09);

  /* Functional — verified ≥ 4.5:1 against their foreground */
  --green-500:   oklch(0.696 0.170 162.48);
  --amber-500:   oklch(0.769 0.188 70.08);
  --red-500:     oklch(0.637 0.237 25.331);
  --sky-500:     oklch(0.685 0.169 237.32);
}

/* ─────────────────────────────────────────────────────────
   Layer 2 — Semantic tokens (LIGHT)
   ───────────────────────────────────────────────────────── */
:root {
  --radius: 0.625rem;

  --background:            var(--neutral-50);
  --foreground:            var(--neutral-950);

  --card:                  oklch(1 0 0);
  --card-foreground:       var(--neutral-950);

  --popover:               oklch(1 0 0);
  --popover-foreground:    var(--neutral-950);

  --primary:               var(--violet-600);
  --primary-foreground:    oklch(0.985 0 0);

  --secondary:             var(--neutral-100);
  --secondary-foreground:  var(--neutral-900);

  --muted:                 var(--neutral-100);
  --muted-foreground:      var(--neutral-500);

  --accent:                var(--neutral-100);
  --accent-foreground:     var(--neutral-900);

  --destructive:           var(--red-500);
  --destructive-foreground: oklch(0.985 0 0);

  --border:                var(--neutral-200);
  --input:                 var(--neutral-200);
  --ring:                  var(--violet-600);

  /* Functional (feedback) */
  --success:               var(--green-500);
  --success-foreground:    oklch(0.985 0 0);
  --warning:               var(--amber-500);
  --warning-foreground:    oklch(0.205 0 0);
  --info:                  var(--sky-500);
  --info-foreground:       oklch(0.985 0 0);

  /* Chart palette (for any analytics later) */
  --chart-1: var(--violet-500);
  --chart-2: var(--sky-500);
  --chart-3: var(--green-500);
  --chart-4: var(--amber-500);
  --chart-5: var(--red-500);

  /* Sidebar (dashboard chrome) */
  --sidebar:                 oklch(1 0 0);
  --sidebar-foreground:      var(--neutral-700);
  --sidebar-primary:         var(--violet-600);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent:          var(--neutral-100);
  --sidebar-accent-foreground: var(--neutral-900);
  --sidebar-border:          var(--neutral-200);
  --sidebar-ring:            var(--violet-600);
}

/* ─────────────────────────────────────────────────────────
   Semantic tokens (DARK)
   ───────────────────────────────────────────────────────── */
.dark {
  --background:            oklch(0.145 0 0);
  --foreground:            var(--neutral-50);

  --card:                  oklch(0.205 0 0);
  --card-foreground:       var(--neutral-50);

  --popover:               oklch(0.205 0 0);
  --popover-foreground:    var(--neutral-50);

  --primary:               var(--violet-500);
  --primary-foreground:    oklch(0.985 0 0);

  --secondary:             oklch(0.269 0 0);
  --secondary-foreground:  var(--neutral-50);

  --muted:                 oklch(0.269 0 0);
  --muted-foreground:      var(--neutral-400);

  --accent:                oklch(0.269 0 0);
  --accent-foreground:     var(--neutral-50);

  --destructive:           oklch(0.704 0.191 22.216);
  --destructive-foreground: oklch(0.985 0 0);

  --border:                oklch(1 0 0 / 8%);
  --input:                 oklch(1 0 0 / 12%);
  --ring:                  var(--violet-500);

  --success:               oklch(0.696 0.170 162.48);
  --success-foreground:    oklch(0.145 0 0);
  --warning:               oklch(0.828 0.189 84.43);
  --warning-foreground:    oklch(0.145 0 0);
  --info:                  oklch(0.685 0.169 237.32);
  --info-foreground:       oklch(0.985 0 0);

  --chart-1: var(--violet-400);
  --chart-2: var(--sky-500);
  --chart-3: var(--green-500);
  --chart-4: var(--amber-500);
  --chart-5: oklch(0.704 0.191 22.216);

  --sidebar:                 oklch(0.205 0 0);
  --sidebar-foreground:      var(--neutral-200);
  --sidebar-primary:         var(--violet-500);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent:          oklch(0.269 0 0);
  --sidebar-accent-foreground: var(--neutral-50);
  --sidebar-border:          oklch(1 0 0 / 8%);
  --sidebar-ring:            var(--violet-500);
}

/* ─────────────────────────────────────────────────────────
   Layer 3 — Tailwind theme bindings (CSS-first config)
   ───────────────────────────────────────────────────────── */
@theme inline {
  /* Colors */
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
  --color-destructive-foreground: var(--destructive-foreground);

  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-info: var(--info);
  --color-info-foreground: var(--info-foreground);

  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);

  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* Radius */
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --radius-2xl: calc(var(--radius) + 8px);

  /* Typography */
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);

  /* Motion */
  --ease-out-quad: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring:   cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Shadow (subtle, layered) */
  --shadow-xs: 0 1px 2px 0 oklch(0 0 0 / 0.04);
  --shadow-sm: 0 1px 3px 0 oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06);
  --shadow-md: 0 4px 6px -1px oklch(0 0 0 / 0.08), 0 2px 4px -2px oklch(0 0 0 / 0.06);
  --shadow-lg: 0 10px 15px -3px oklch(0 0 0 / 0.08), 0 4px 6px -4px oklch(0 0 0 / 0.06);
  --shadow-xl: 0 20px 25px -5px oklch(0 0 0 / 0.10), 0 8px 10px -6px oklch(0 0 0 / 0.06);
}

/* ─────────────────────────────────────────────────────────
   Base layer
   ───────────────────────────────────────────────────────── */
@layer base {
  * { @apply border-border; }
  *:focus-visible { @apply outline-2 outline-offset-2 outline-ring; }
  html { color-scheme: light dark; }
  body { @apply bg-background text-foreground antialiased; font-feature-settings: "cv11", "ss01"; }
  ::selection { @apply bg-primary/15 text-foreground; }
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

> Anything not in this list (colors, radii, shadows, easings) is **out of bounds** for component code. If you need a new token, add it here first.

## Typography

### Fonts

- **Sans**: [Inter](https://rsms.me/inter/) (via `next/font/google` with `--font-sans`)
- **Mono**: [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (via `next/font/google` with `--font-mono`) — used in code snippets on the install page

Set them in `app/layout.tsx`:

```tsx
import { Inter, JetBrains_Mono } from "next/font/google";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

<body className={`${sans.variable} ${mono.variable} font-sans antialiased`}>
```

### Type scale

| Use | Class | Size / Leading |
|---|---|---|
| Display (hero) | `text-5xl sm:text-6xl font-semibold tracking-tight` | 48–60 / 1.05 |
| H1 (page title) | `text-3xl font-semibold tracking-tight` | 30 / 1.2 |
| H2 (section) | `text-2xl font-semibold tracking-tight` | 24 / 1.25 |
| H3 (card title) | `text-lg font-semibold` | 18 / 1.4 |
| Body | `text-sm leading-6` | 14 / 1.5 |
| Small | `text-xs leading-5 text-muted-foreground` | 12 / 1.4 |
| Code inline | `font-mono text-[0.85em]` | – |

**Font weights used:** 400 (regular), 500 (medium for emphasis), 600 (semibold for headings). No 700/bold.

**Line length:** body copy capped at `max-w-prose` (≈ 65 ch).

## Density

| Element | Height |
|---|---|
| Button (default) | `h-9` (36 px) |
| Button (sm) | `h-8` (32 px) |
| Button (lg) | `h-10` (40 px) |
| Input / Select | `h-9` |
| Top bar | `h-16` (64 px) |
| Sidebar item | `h-9` |
| Card padding | `p-5` or `p-6` |
| Section padding (marketing) | `py-20 sm:py-28` |
| Container | `mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8` |

## Border radius

We use one base value (`--radius: 0.625rem` ≈ 10 px) and three derived sizes (`-sm`, `-md`, `-lg`, `-xl`, `-2xl`). Pills/avatars use `rounded-full`.

- Inputs, buttons, small cards → `rounded-md` (8 px)
- Large cards, panels → `rounded-lg` (10 px)
- Modal/dialog → `rounded-xl` (14 px)
- Floating widget bubble → `rounded-full`

## Shadows

Five named shadows mapped to Tailwind utilities: `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`. Choose by elevation:

| Component | Shadow |
|---|---|
| Card on background | `shadow-sm` |
| Dropdown menu / Popover | `shadow-md` |
| Dialog | `shadow-xl` |
| Floating chat bubble | `shadow-lg` |
| Sticky header (scrolled) | `shadow-xs` |

In **dark mode** we de-emphasize shadows: use rings or subtle gradients instead, since dark backgrounds don't need separation by elevation as much.

## Motion

| Token | Duration | Use |
|---|---|---|
| `duration-100` | 100 ms | Color/opacity fades |
| `duration-150` | 150 ms | Hover/focus, button presses (default) |
| `duration-200` | 200 ms | Dropdown open, sidebar slide |
| `duration-300` | 300 ms | Modal open, page transitions |

Easing utilities (added via `@theme`): `ease-out-quad`, `ease-out-expo`, `ease-spring`. Use `ease-out-expo` for entrances, `ease-out-quad` for exits.

`tw-animate-css` (already installed by shadcn) provides `animate-in`, `animate-out`, `slide-in-from-bottom-2`, etc. — use these consistently.

**Reduced motion**: handled globally via the `prefers-reduced-motion` rule in `globals.css` above.

## Iconography

Already locked in step 06. Reinforce here:

- Library: **lucide-react** only
- Default stroke: `2`
- Dashboard chrome (sidebar/topbar): `strokeWidth={1.75}`
- Sizes: `size-4` (16 px) inline, `size-5` (20 px) primary, `size-6` (24 px) emphasis, `size-12` (48 px) empty states
- Color: inherit via `text-*` utilities — never hardcode

## Component composition rules

1. **Always start from a shadcn primitive.** If shadcn has it, use it. Don't reinvent dropdowns, dialogs, popovers.
2. **No inline `style={{ color: '#...' }}`** in dashboard code. The only exception is the **widget preview** (it must reflect the user-picked brand color in real time).
3. **States must be visible**: every interactive element has `hover`, `focus-visible`, `disabled`, and `active` styles. Use Tailwind state variants, not custom CSS.
4. **Loading states**: prefer `Skeleton` placeholders over spinners for content. Use `Loader2` spinner only inside buttons during async actions.
5. **Empty states**: always use the `<EmptyState>` component pattern (icon + title + 1-line description + CTA).
6. **Error states**: use `<Alert variant="destructive">` with an icon and a concrete action.
7. **Form feedback**: inline error under each field; `aria-invalid` set; toast for submission-wide errors.

## Theme switching

Already installed `next-themes` in step 04. Add a switcher component:

```tsx
// components/theme-toggle.tsx
"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function ThemeToggle() {
  const { setTheme } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Toggle theme">
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Mount it:
- In the marketing header (right side, next to the **Log in** button)
- In the dashboard top bar (next to the user menu)

Default theme is **`system`** — respects OS preference. User choice persists in `localStorage` (handled by `next-themes`).

## Accessibility checklist (apply to every screen)

- [ ] All text passes **WCAG AA** contrast against its background (use `color-contrast-checker` browser tool in dev)
- [ ] All interactive elements have a visible **focus-visible** ring (`outline-ring`)
- [ ] All images and icon-only buttons have `alt` or `aria-label`
- [ ] Heading order is semantic (`h1` → `h2` → `h3`, no skipping)
- [ ] Forms have `<Label htmlFor>` linked to every input
- [ ] Errors use `aria-invalid="true"` + `aria-describedby` pointing to the message
- [ ] Tab order matches visual order (no `tabIndex > 0`)
- [ ] Color is never the only signal (icons + text always accompany red/green)
- [ ] Reduced-motion preference is respected (the CSS rule above)
- [ ] All shadcn components keep their built-in ARIA roles (don't strip them)

## What about the **widget**?

The embeddable `widget.js` (step 29) lives on third-party sites and **cannot** rely on the host page's CSS. It carries its own minimal style block (inlined) and uses the user-configured brand color. The semantics still mirror this design system:

- Border radius: `12px` (panel), `9999px` (bubble)
- Shadow: 0 10px 25px rgba(0,0,0,.15)
- Font stack: native (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`)
- Brand color: comes from the widget config (user's choice)
- Dark mode for the widget itself is **post-MVP** — for now it's always the light theme on a white panel

## Acceptance criteria

- [ ] `globals.css` contains all three layers (primitives, semantic, `@theme inline`) exactly as documented
- [ ] No `tailwind.config.ts` file exists
- [ ] Toggling `<html class="dark">` flips every color (no hardcoded greys/whites)
- [ ] `<ThemeToggle />` mounted in marketing header + dashboard top bar
- [ ] All shadcn components inherit the new violet primary (button defaults look violet)
- [ ] Focus ring is visible on every focusable element
- [ ] Page renders correctly with `prefers-reduced-motion: reduce` (no jarring animations)
- [ ] Body text passes AA contrast in both modes (verify with browser devtools)

## Next

→ [06 – Lucide React Icons](./06-frontend-lucide-icons.md)
