# 06 – Frontend: Lucide React Icons

## Why Lucide

- 1,400+ MIT-licensed open-source icons
- Tree-shakeable (only the icons you import end up in the bundle)
- Already the default icon set for shadcn/ui — perfect visual match
- Stroke-based SVGs that respect `currentColor` and `size` props

## Install

```bash
pnpm --filter web add lucide-react
```

## Usage

```tsx
import { MessageCircle, Settings, Trash2 } from "lucide-react";

<MessageCircle className="size-5 text-muted-foreground" />
```

### Sizing

- Use Tailwind `size-N` (`size-4` = 16px, `size-5` = 20px, `size-6` = 24px).
- Don't pass the `size` prop unless you need a non-rem pixel value; `className` is more consistent.

### Color

Icons inherit `color` from the parent. Apply `text-*` classes:

```tsx
<Trash2 className="size-4 text-destructive" />
```

### Stroke width

For lighter/heavier weight: `<Settings strokeWidth={1.5} />`. Default is `2`. We standardize on **`1.75`** for dashboard chrome and **`2`** for inline action icons.

## Icon inventory for the MVP

Define this list in `src/lib/icons.ts` for consistency. Don't import from random icons across files.

```ts
export {
  // Navigation
  Home,
  Building2,         // Companies
  MessageSquare,     // Widgets
  MessagesSquare,    // Conversations
  Settings,
  LogOut,
  User as UserIcon,
  // Actions
  Plus,
  Pencil,
  Trash2,
  Copy,
  Check,
  X,
  // States
  Loader2,
  AlertCircle,
  CircleCheck,
  Info,
  // Chat
  Send,
  Bot,
  Sparkles,
  // Misc
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Eye,
  EyeOff,
  Search,
  Sun,
  Moon,
  Code,              // Embed script
  Palette,           // Customize
} from "lucide-react";
```

Then everywhere else:

```ts
import { Plus, Pencil, Trash2 } from "@/lib/icons";
```

This keeps the `lucide-react` import surface auditable in one file.

## Loading spinner pattern

```tsx
import { Loader2 } from "@/lib/icons";

<Button disabled={isLoading}>
  {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
  Save changes
</Button>
```

## Empty state pattern

```tsx
import { MessagesSquare } from "@/lib/icons";

<div className="flex flex-col items-center justify-center py-16 text-center">
  <MessagesSquare className="size-12 text-muted-foreground" strokeWidth={1.5} />
  <h3 className="mt-4 text-lg font-semibold">No conversations yet</h3>
  <p className="text-sm text-muted-foreground">Embed the widget on your site to start receiving messages.</p>
</div>
```

## Don't mix icon libraries

We only use **lucide-react**. No Heroicons, no React Icons, no Phosphor. This keeps the visual language coherent and the bundle small.

## Acceptance criteria

- [ ] `lucide-react` is installed in `apps/web`
- [ ] `src/lib/icons.ts` re-exports the icons listed above
- [ ] All feature pages import icons from `@/lib/icons` only

## Next

→ [07 – Landing Page](./07-frontend-landing-page.md)
