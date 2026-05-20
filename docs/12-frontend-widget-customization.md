# 12 – Frontend: Widget Customization

## Goal

After a widget is created, the user can fine-tune every customizable aspect of how it looks and behaves. This page is the most-used part of the dashboard.

## Route

```
/companies/[companyId]/widgets/[widgetId]/customize
```

## Layout

Two-column with sticky live preview on the right:

```
┌────────────────────────────────┬──────────────┐
│ Tabs: Appearance · AI · Limits │              │
│                                │   Live       │
│ [form for selected tab]        │   preview    │
│                                │   (sticky)   │
│                                │              │
└────────────────────────────────┴──────────────┘
```

## Tabs

We use shadcn `Tabs` (Radix) with **three** sections:

### Tab 1 – Appearance

| Field | Type | Notes |
|---|---|---|
| Name | text | Internal name (not shown to customers) |
| Bot name | text | Header label in the bubble (e.g. "Acme Assistant") |
| Bot avatar URL | URL | Optional image shown next to messages |
| Brand color | color picker | Hex; used for bubble, header, send button |
| Position | radio | `bottom-right` / `bottom-left` |
| Welcome message | textarea | First message the bot says |
| Placeholder text | text | Text inside the input box |

### Tab 2 – AI

| Field | Type | Notes |
|---|---|---|
| Model | select | `gpt-4o-mini` · `gpt-4o` · `gpt-3.5-turbo` |
| System prompt | textarea (8 rows) | Full editing, supports `{{COMPANY_NAME}}` token |
| Temperature | slider (0–1, step 0.1) | Default 0.7 |
| Max tokens | number input (256–2048) | Default 512 |

Show a small **token estimator** under the system prompt ("~120 tokens"). For MVP we can approximate locally: `length / 4`.

### Tab 3 – Limits

| Field | Type | Notes |
|---|---|---|
| Allowed origins | tag input | Hostnames where the widget may load (`example.com`, `www.example.com`) |
| Status | switch | Active / Inactive |

The allowed-origins list defaults to **empty = allow any** for ease of MVP onboarding. We show a yellow callout encouraging users to set it before going live.

## Form state

One `react-hook-form` form wrapping all three tabs. Submitting on any tab saves the full widget.

```ts
const form = useForm<WidgetUpdateInput>({
  resolver: zodResolver(widgetUpdateSchema),
  defaultValues: widget,
});

const onSubmit = async (values: WidgetUpdateInput) => {
  const { data } = await api.patch(`/v1/widgets/${widget.id}`, values);
  queryClient.setQueryData(["widget", widget.id], data);
  toast.success("Widget saved");
};
```

### Auto-save (optional MVP)

Debounced auto-save after 800 ms of inactivity. If skipped for MVP, show a sticky "Save changes" button at the bottom of the form that lights up when the form `isDirty`.

## Color picker

Use a simple component:

```tsx
<Popover>
  <PopoverTrigger>
    <button
      className="flex h-10 items-center gap-2 rounded-md border px-3"
      style={{ backgroundColor: value }}
    >
      <span className="size-5 rounded border" style={{ backgroundColor: value }} />
      <span className="font-mono text-sm">{value}</span>
    </button>
  </PopoverTrigger>
  <PopoverContent>
    {/* native <input type="color" /> + hex text input + preset swatches */}
    <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
    <div className="mt-3 grid grid-cols-6 gap-2">
      {PRESETS.map((hex) => (
        <button
          key={hex}
          onClick={() => onChange(hex)}
          className="size-7 rounded border"
          style={{ backgroundColor: hex }}
        />
      ))}
    </div>
  </PopoverContent>
</Popover>
```

PRESETS: `["#0F172A", "#2563EB", "#0EA5E9", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6"]`.

## Origins tag input

A simple input that converts comma-separated entries to chips:

```tsx
<TagInput
  value={field.value}
  onChange={field.onChange}
  validate={(v) => /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(v)}
  placeholder="example.com"
/>
```

Show validation errors inline ("Not a valid hostname").

## Live preview behavior

The preview component re-renders on every form `watch()` value change. It shows:

- Closed bubble (color, position)
- Open chat panel with: header (bot name + avatar), welcome message, mock conversation, input with placeholder, send button (brand color)

Live preview does **not** actually call OpenAI. To test real responses, the user uses the **"Send test message"** button which calls the public chat endpoint with the widget's `publicKey`.

### Test message button

```tsx
<Button variant="outline" onClick={sendTestMessage} disabled={testing}>
  {testing ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
  Send test message
</Button>
```

`sendTestMessage` calls `POST /v1/chat/message` with the widget's `publicKey` and shows the result in a small "Test conversation" pane below the form.

## System prompt helpers

A "Templates" dropdown below the textarea inserts proven prompts:

- **Friendly support** (default)
- **Strict (no off-topic)** – "Only answer questions about {{COMPANY_NAME}}. If unrelated, reply with: 'I can only help with {{COMPANY_NAME}} questions.'"
- **Sales assistant** – "You are a sales rep…"

User can edit after insertion.

## Schema

```ts
export const widgetUpdateSchema = z.object({
  name: z.string().min(2).max(80),
  botName: z.string().min(1).max(40),
  botAvatarUrl: z.string().url().nullable().optional(),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: z.enum(["bottom-right", "bottom-left"]),
  welcomeMessage: z.string().min(1).max(500),
  placeholder: z.string().min(1).max(80),
  systemPrompt: z.string().min(10).max(4000),
  model: z.enum(["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"]),
  temperature: z.number().min(0).max(1),
  maxTokens: z.number().int().min(256).max(2048),
  allowedOrigins: z.array(z.string()).default([]),
  isActive: z.boolean(),
});
```

## Acceptance criteria

- [ ] Three tabs all bound to one form
- [ ] Live preview updates on every change
- [ ] "Send test message" actually hits OpenAI and returns a reply
- [ ] Color picker works on mobile
- [ ] Allowed-origin tag input enforces valid hostnames
- [ ] Saving persists and shows a success toast
- [ ] Leaving the page while dirty shows a "discard changes?" prompt (`beforeunload`)

## Next

→ [13 – Embed Script Generator](./13-frontend-embed-script.md)
