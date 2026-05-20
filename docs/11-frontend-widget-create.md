# 11 – Frontend: Create Widget

## Goal

Let a user create a chat widget inside a selected company. A widget is the actual chat-bubble configuration that will be embedded on the user's website.

## Routes

```
/companies/[companyId]/widgets                      → list
/companies/[companyId]/widgets/new                  → create
/companies/[companyId]/widgets/[widgetId]           → overview
/companies/[companyId]/widgets/[widgetId]/customize → customize (step 12)
/companies/[companyId]/widgets/[widgetId]/install   → embed script (step 13)
/companies/[companyId]/widgets/[widgetId]/conversations → see step 28
```

## API endpoints

From [25 – Widgets Module](./25-backend-widgets-module.md):

| Method | Path | Purpose |
|---|---|---|
| GET | `/v1/companies/:companyId/widgets` | List widgets |
| POST | `/v1/companies/:companyId/widgets` | Create |
| GET | `/v1/widgets/:id` | Get widget (includes settings) |
| PATCH | `/v1/widgets/:id` | Update name/settings |
| DELETE | `/v1/widgets/:id` | Delete |

## Widget data type

```ts
// src/types/index.ts
export type WidgetPosition = "bottom-right" | "bottom-left";
export type AIModel = "gpt-4o-mini" | "gpt-4o" | "gpt-3.5-turbo";

export type Widget = {
  id: string;
  companyId: string;
  publicKey: string;        // used in <script data-widget-id="...">
  name: string;
  isActive: boolean;

  // Appearance
  brandColor: string;       // hex
  position: WidgetPosition;
  welcomeMessage: string;
  placeholder: string;      // input placeholder
  botName: string;
  botAvatarUrl: string | null;

  // AI behavior
  systemPrompt: string;
  model: AIModel;
  temperature: number;      // 0..1
  maxTokens: number;        // 256..2048

  // Limits
  allowedOrigins: string[]; // hostnames

  createdAt: string;
  updatedAt: string;
};
```

> `publicKey` is a UUID/nanoid generated server-side. It is **safe to expose** in the script tag because we additionally enforce `allowedOrigins` server-side.

## List page

- `PageHeader` (title: "Widgets", action: "+ New widget")
- Table or grid of widget cards: name, status badge (Active/Inactive), preview color swatch, "Edit" / "Install" / "Delete" actions
- Empty state when no widgets

## Create page (`/widgets/new/page.tsx`)

Single, **simple form** for MVP – only the essential fields. Customization comes after creation.

| Field | Default | Notes |
|---|---|---|
| Name | "" | required, min 2 |
| Welcome message | "Hi 👋 How can I help you today?" | required |
| Brand color | `#0F172A` | color input |
| Position | `bottom-right` | select |
| AI model | `gpt-4o-mini` | select |
| System prompt | sensible default (see below) | textarea |

### Default system prompt

```
You are a helpful, friendly customer support assistant for {{COMPANY_NAME}}.
Answer concisely. If you don't know the answer, politely say so and suggest the
customer email support. Never make up product information.
```

The placeholder `{{COMPANY_NAME}}` gets replaced server-side at chat time.

### Schema

```ts
import { z } from "zod";

export const widgetCreateSchema = z.object({
  name: z.string().min(2).max(80),
  welcomeMessage: z.string().min(1).max(500),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: z.enum(["bottom-right", "bottom-left"]),
  model: z.enum(["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"]),
  systemPrompt: z.string().min(10).max(4000),
});
export type WidgetCreateInput = z.infer<typeof widgetCreateSchema>;
```

### Form layout

Two-column on desktop:
- **Left**: form fields
- **Right**: **Live preview** – a static rendering of the bubble + welcome message using the chosen color and position (purely visual; not a real chat session)

The live preview is a reusable `WidgetPreview` component (also used on the customize page in step 12).

## WidgetPreview component (sketch)

```tsx
// components/widgets/widget-preview.tsx
"use client";

type Props = {
  brandColor: string;
  position: "bottom-right" | "bottom-left";
  welcomeMessage: string;
  botName: string;
};

export function WidgetPreview({ brandColor, position, welcomeMessage, botName }: Props) {
  return (
    <div className="relative h-[420px] rounded-lg border bg-[url('/preview-bg.svg')] bg-cover">
      <div className={`absolute bottom-4 ${position === "bottom-right" ? "right-4" : "left-4"} flex flex-col items-end gap-3`}>
        <div className="w-72 rounded-lg border bg-background p-3 shadow-lg">
          <div className="mb-2 text-xs font-semibold" style={{ color: brandColor }}>{botName}</div>
          <div className="rounded-md bg-muted p-3 text-sm">{welcomeMessage}</div>
        </div>
        <button
          className="flex size-14 items-center justify-center rounded-full text-white shadow-lg"
          style={{ backgroundColor: brandColor }}
        >
          <MessageCircle className="size-6" />
        </button>
      </div>
    </div>
  );
}
```

This is **not** the real widget JS — it's a Tailwind mock used in the dashboard so the user sees their settings live as they edit.

## On submit

1. `POST /v1/companies/:companyId/widgets` with the form payload
2. On success: toast "Widget created", redirect to `/companies/:companyId/widgets/:widgetId/install`
3. On error: form-level error using `react-hook-form`'s `setError("root", ...)`

## Widget overview page

When the user lands on `/companies/:c/widgets/:w` they see:
- `PageHeader` with widget name, status toggle, tabs/links: **Customize** · **Install** · **Conversations**
- A widget preview at the top
- A quick stats card (messages today, total conversations) – placeholder OK

## Status toggle (Active/Inactive)

A `Switch` in the top right. Inactive widgets refuse incoming chat (server returns 403). Toggling sends `PATCH /v1/widgets/:id` with `{ isActive }`.

## Delete

Same pattern as company delete – `AlertDialog` confirmation, then `DELETE /v1/widgets/:id`, then redirect to widgets list.

## Acceptance criteria

- [ ] User can create a widget with sensible defaults
- [ ] Live preview reflects form changes immediately
- [ ] Submission redirects to the install page
- [ ] Widget overview shows preview + tabs
- [ ] Status toggle persists across reloads

## Next

→ [12 – Widget Customization](./12-frontend-widget-customization.md)
