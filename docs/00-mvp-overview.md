# 00 – MVP Overview

## Vision

Support AI is a SaaS platform that lets any website owner add an **AI-powered chat widget** to their site in under 5 minutes. The widget is embedded by pasting a single `<script>` tag, similar to how Intercom, Crisp, Tawk.to, or WeChat Customer Service widgets are integrated.

The long-term vision (covered in `deep-research-report.md`) is a full e-commerce support platform with Shopify integration, RAG knowledge base, multi-channel messaging, and human handoff. The MVP below focuses **only** on getting the core embeddable chat experience working end-to-end.

## MVP goal (one sentence)

> A user can sign up, configure an AI widget, paste a script tag on their site, and have visitors chat with OpenAI through a branded bubble — with all conversations stored and visible in a dashboard.

## In-scope features

### Marketing site (public)
- Landing page (hero, features, pricing placeholder, footer)
- Sign-up & sign-in pages

### Dashboard (authenticated)
- Auth: sign up, sign in, sign out, session persistence
- **Companies**: create / list / edit / delete companies (a user can own many companies)
- **Widgets**: under each company, create / list / edit / delete widgets
- **Widget customization**: name, brand color, position (bottom-right / bottom-left), welcome message, AI system prompt, AI model selection
- **Embed script**: a copy-to-clipboard `<script>` snippet that loads the widget on any site
- **Conversations**: read-only view of all chat sessions per widget (list + transcript)

### Embeddable widget (public JS)
- Loaded from `https://app.example.com/widget.js?id=<widgetId>`
- Renders a floating chat bubble on the host site
- Customer can open the bubble, type messages, receive AI replies
- Maintains a session ID in `localStorage` so conversations persist across reloads

### Backend API (NestJS)
- Authenticated REST API for the dashboard (JWT)
- Public REST API for the widget (scoped by `widgetId` + origin check)
- OpenAI chat completions (streaming optional in MVP, non-streaming is fine)
- PostgreSQL persistence via Prisma

## Out of scope (post-MVP)

| Feature | Phase |
|---|---|
| Shopify OAuth & order lookups | Phase 2 |
| Knowledge-base RAG (embeddings + vector DB) | Phase 2 |
| Human-agent handoff / ticketing | Phase 2 |
| WhatsApp, FB Messenger, Email channels | Phase 3 |
| Stripe billing & subscription plans | Phase 3 |
| Team members / roles per company | Phase 3 |
| Analytics & CSAT | Phase 4 |
| Multilingual auto-detection | Phase 4 |

## Success criteria for MVP

- [ ] A new user can sign up in < 30 seconds
- [ ] A new widget can be created and embedded on a test HTML page in < 2 minutes
- [ ] The widget loads on any third-party site without console errors
- [ ] Customer messages reach OpenAI and replies render in the bubble in < 5 seconds
- [ ] All messages are persisted and visible in the dashboard
- [ ] The whole MVP can run locally with `docker compose up` (Postgres) + two `pnpm dev` processes

## Target users (MVP)

- Indie hackers and small business owners who want a 24/7 FAQ bot on their site
- SaaS landing pages that want to answer pre-sales questions
- Anyone who today uses Crisp/Tawk.to but wants AI-first responses

## High-level data model (MVP)

```
User  1───*  Company  1───*  Widget  1───*  Conversation  1───*  Message
```

- **User**: authenticated SaaS customer (email + hashed password)
- **Company**: a logical grouping (one user can have many; ex: a freelancer with 3 client sites)
- **Widget**: one chat widget configuration (lives under a Company)
- **Conversation**: one chat session from an end-customer (lives under a Widget)
- **Message**: one message inside a conversation (role: `user` | `assistant` | `system`)

Full Prisma schema is in [16 – Database & Prisma](./16-backend-database-prisma.md).

## High-level request flow

1. **Dashboard request** (authenticated):
   `Next.js (browser)` → `Next.js Route Handler / Server Action` → `NestJS API (JWT)` → `Postgres`
2. **Widget chat request** (public):
   `Customer site` → `widget.js` → `NestJS /v1/chat/message` (validated by `widgetId` + `Origin`) → `OpenAI` → reply → persist `Message` → return to widget

## Repo layout (monorepo)

We use a **pnpm workspaces monorepo** with two apps:

```
support-ai/
├── apps/
│   ├── web/        # Next.js 14 (App Router) – marketing + dashboard
│   └── api/        # NestJS 10 – REST API
├── packages/
│   └── widget/     # Vanilla TS that compiles to a single widget.js
├── docs/
└── deep-research-report.md
```

Details in [02 – Project Structure](./02-project-structure.md).
