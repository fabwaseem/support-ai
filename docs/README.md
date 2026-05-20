# Support AI – MVP Documentation

This folder contains step-by-step documentation for building the **MVP** of Support AI: an embeddable AI chat widget that website owners can add to their site (similar to Intercom, Crisp, Tawk.to), powered by OpenAI.

> **MVP scope:** A generic AI chat widget that any website can embed via a single `<script>` tag. The full e-commerce / Shopify integration described in `deep-research-report.md` will come in later phases.

## Project conventions

- **Always use CLIs** to scaffold and add packages (`pnpm dlx create-next-app`, `pnpm dlx @nestjs/cli`, `pnpm dlx shadcn@latest add`, `pnpm dlx prisma`, `pnpm dlx @better-auth/cli`). Never pin versions by hand-editing `package.json`.
- **Latest stable versions only**: Next.js 15, React 19, Tailwind v4, NestJS 11, Prisma 7, Better Auth latest.
- **Tailwind v4** uses CSS-first config — no `tailwind.config.ts`. Theme tokens live in `globals.css` under `@theme`.
- **Prisma 7** requires the `prisma-client` generator with a mandatory `output` path, a driver adapter (`@prisma/adapter-pg`), and a `prisma.config.ts` file (the URL is no longer in `schema.prisma`).
- **Better Auth** owns all authentication, including Google OAuth. It runs in the Next.js app and shares the Postgres DB with NestJS. NestJS only **validates** session cookies via the `session` table — it does not issue tokens.
- **Local PostgreSQL** (not Docker). Default superuser `postgres`, password `root`. Project DB: `supportai`.
- **One design system, two modes.** All colors, radii, shadows, and motion tokens live in `apps/web/src/app/globals.css`. Light + dark are designed together (OKLCH, WCAG AA). See [05b – Design System](./05b-frontend-design-system.md) — read it before building any UI.

## How to read these docs

Each file is a self-contained step. Follow them **in numerical order**. Each doc explains:

- **Goal** – what we are building in this step
- **Packages** – exact npm packages to install
- **Files** – which files to create/edit
- **Flow** – how the data moves
- **Acceptance criteria** – how we know the step is done

## Table of Contents

### Foundation
- [00 – MVP Overview](./00-mvp-overview.md)
- [01 – Tech Stack](./01-tech-stack.md)
- [02 – Project Structure](./02-project-structure.md)
- [03 – Environment Setup](./03-environment-setup.md)

### Frontend (Next.js Dashboard)
- [04 – Next.js Setup (CLI + Turbopack)](./04-frontend-nextjs-setup.md)
- [05 – shadcn/ui Setup (Tailwind v4)](./05-frontend-shadcn-setup.md)
- [05b – Design System & Theming (light + dark)](./05b-frontend-design-system.md)
- [06 – Lucide React Icons](./06-frontend-lucide-icons.md)
- [07 – Landing Page](./07-frontend-landing-page.md)
- [08 – Authentication (Better Auth + Google)](./08-frontend-authentication.md)
- [09 – Dashboard Layout](./09-frontend-dashboard-layout.md)
- [10 – Companies Management](./10-frontend-companies-management.md)
- [11 – Create Widget](./11-frontend-widget-create.md)
- [12 – Widget Customization](./12-frontend-widget-customization.md)
- [13 – Embed Script Generator](./13-frontend-embed-script.md)

### Backend (NestJS API)
- [14 – NestJS Setup (CLI)](./14-backend-nestjs-setup.md)
- [15 – Backend Folder Structure](./15-backend-folder-structure.md)
- [16 – Database & Prisma (v7)](./16-backend-database-prisma.md)
- [17 – Config & Environment](./17-backend-config-env.md)
- [18 – Logging](./18-backend-logging.md)
- [19 – Error Handling](./19-backend-error-handling.md)
- [20 – Validation](./20-backend-validation.md)
- [21 – Security (CORS, Helmet, Throttling)](./21-backend-security.md)
- [22 – Auth Module (Better Auth session guard)](./22-backend-auth-module.md)
- [23 – Users Module](./23-backend-users-module.md)
- [24 – Companies Module](./24-backend-companies-module.md)
- [25 – Widgets Module](./25-backend-widgets-module.md)
- [26 – OpenAI Integration](./26-backend-openai-integration.md)
- [27 – Chat Module (Public Widget API)](./27-backend-chat-module.md)
- [28 – Conversations Module](./28-backend-conversations-module.md)

### Embeddable Widget
- [29 – Embeddable Widget Script](./29-embeddable-widget-script.md)

### Reference
- [30 – API Endpoints Reference](./30-api-endpoints-reference.md)
- [31 – Local Development](./31-local-development.md)
- [32 – MVP Checklist](./32-mvp-checklist.md)

## High-level architecture (MVP)

```
+-------------------+       +-------------------------+       +-------------------+
|                   |       |                         |       |                   |
|  Customer Site    |       |   Next.js App           |       |   NestJS API      |
|  (any website)    |       |   (Dashboard +          |       |   (Backend)       |
|                   |       |    Better Auth)         |       |                   |
|  <script src=...> |       |                         |       |  - Users          |
|  Loads widget.js  |       |  - Landing              |       |  - Companies      |
|                   |       |  - Auth pages (BA)      |       |  - Widgets        |
|  Chat UI          |       |  - Dashboard            |       |  - Chat (public)  |
|                   |       |  - Widget config        |       |  - Conversations  |
+---------+---------+       |  - /api/auth/[...all]   |       |                   |
          |                 +---------+---------------+       +---------+---------+
          |                           |                                 |
          | POST /v1/chat/message     |  REST + Better Auth cookie      |
          +-------------------------->+--------------------------------->|
          (no cookie, public)         |                                 |
                                      v                                 v
                            +-------------------------------------------+
                            |  PostgreSQL (Prisma 7 + adapter-pg)       |
                            |   - Better Auth: user / session / account |
                            |   - Business:   company / widget / chat   |
                            +-------------------------------------------+

                                              ▼
                                    +-------------------+
                                    |  OpenAI API       |
                                    |  (gpt-4o-mini)    |
                                    +-------------------+
```

The Next.js app and the NestJS API **share one Postgres database**. Better Auth writes the auth tables; both apps read them.

## MVP user journey

1. A SaaS user opens the marketing site → clicks **Continue with Google** (or email signup) — Better Auth handles it.
2. They create a **Company** (their brand/business).
3. Inside the company they create a **Widget** (name, color, greeting, system prompt).
4. They copy a framework-specific `<script>` snippet (HTML / Next.js / Vue / WordPress / Shopify / …) and paste it into their website.
5. End-customers visiting that website see the chat bubble, open it, and talk to the AI.
6. The SaaS user reads conversations in the dashboard.

## What is NOT in the MVP

- Shopify OAuth & order lookups
- Knowledge-base RAG (vector DB / embeddings)
- Human-agent handoff & ticketing
- WhatsApp / Messenger / Email channels
- Stripe billing
- Slack notifications

These are documented in `deep-research-report.md` and will be phased in later.
