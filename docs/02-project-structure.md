# 02 – Project Structure

We use a **pnpm workspaces monorepo** with two apps and one shared package.

## Top-level layout

```
support-ai/
├── apps/
│   ├── web/                  # Next.js 15 dashboard + marketing + Better Auth
│   └── api/                  # NestJS 11 REST API
├── packages/
│   └── widget/               # Embeddable widget.js (vanilla TS, bundled by esbuild)
├── docs/                     # This documentation folder
├── package.json              # Root, declares workspaces
├── pnpm-workspace.yaml
├── .gitignore
├── .editorconfig
└── README.md
```

> No `docker-compose.yml` — PostgreSQL runs natively on Windows (default user `postgres`, password `root`). See [03 – Environment Setup](./03-environment-setup.md).

## Root files

### `package.json`
```json
{
  "name": "support-ai",
  "private": true,
  "scripts": {
    "dev": "pnpm -r --parallel dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "db:up": "docker compose up -d postgres",
    "db:down": "docker compose down"
  },
  "packageManager": "pnpm@9.0.0"
}
```

### `pnpm-workspace.yaml`
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### Setup the project with CLIs

Every package is created/added via CLI:

```bash
# Workspace init
pnpm init
echo "packages:`n  - apps/*`n  - packages/*" > pnpm-workspace.yaml

# Frontend
pnpm dlx create-next-app@latest apps/web --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --turbopack
pnpm --filter web dlx shadcn@latest init
pnpm --filter web dlx @better-auth/cli@latest init --framework Next.js --package-manager pnpm

# Backend
pnpm dlx @nestjs/cli@latest new apps/api --strict --skip-git --package-manager pnpm
pnpm --filter api dlx prisma@latest init --datasource-provider postgresql

# Widget package
mkdir packages/widget
# (then `pnpm init` and add esbuild — see step 29)
```

## Frontend layout (`apps/web/`)

```
apps/web/
├── public/
│   ├── favicon.svg
│   └── widget.js                       # Built by packages/widget and copied here
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   │   ├── layout.tsx              # Public layout (nav + footer)
│   │   │   └── page.tsx                # Landing page
│   │   ├── (auth)/
│   │   │   ├── layout.tsx              # Centered card layout
│   │   │   ├── login/page.tsx          # Better Auth: email + Google
│   │   │   └── signup/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx              # Sidebar + topbar (auth-gated)
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── companies/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [companyId]/
│   │   │   │       ├── page.tsx
│   │   │   │       ├── settings/page.tsx
│   │   │   │       └── widgets/
│   │   │   │           ├── page.tsx
│   │   │   │           ├── new/page.tsx
│   │   │   │           └── [widgetId]/
│   │   │   │               ├── page.tsx
│   │   │   │               ├── customize/page.tsx
│   │   │   │               ├── install/page.tsx
│   │   │   │               └── conversations/
│   │   │   │                   ├── page.tsx
│   │   │   │                   └── [conversationId]/page.tsx
│   │   ├── api/
│   │   │   └── auth/
│   │   │       └── [...all]/route.ts   # Better Auth handler (toNextJsHandler)
│   │   ├── layout.tsx                  # Root layout (fonts, providers)
│   │   └── globals.css                 # Tailwind v4 @import + @theme block
│   ├── components/
│   │   ├── ui/                         # shadcn components
│   │   ├── marketing/
│   │   ├── dashboard/
│   │   └── widgets/
│   ├── lib/
│   │   ├── api.ts                      # Axios; withCredentials: true
│   │   ├── auth.ts                     # Better Auth server config
│   │   ├── auth-client.ts              # Better Auth React client
│   │   ├── env.ts                      # Zod-parsed env
│   │   ├── icons.ts                    # Re-export lucide-react icons we use
│   │   └── utils.ts                    # cn()
│   ├── hooks/
│   ├── middleware.ts                   # Protects /dashboard via getSessionCookie
│   └── types/
│       └── index.ts
├── components.json                     # shadcn config
├── postcss.config.mjs                  # @tailwindcss/postcss
├── next.config.ts                      # TS now (15+)
├── tsconfig.json
└── package.json
```

> **No `tailwind.config.ts`** — Tailwind v4 puts the theme in `globals.css`. See [05 – shadcn/ui Setup](./05-frontend-shadcn-setup.md).

### Route groups explained

- `(marketing)` – unauthenticated pages, public layout.
- `(auth)` – login & signup screens, no header/footer.
- `(dashboard)` – everything behind auth; sidebar layout.

Route groups (parentheses) **don't appear in the URL**, they only let us share layouts.

## Backend layout (`apps/api/`)

```
apps/api/
├── prisma/
│   ├── schema.prisma                   # provider="prisma-client", output="../generated/client"
│   ├── seed.ts
│   └── migrations/
├── generated/                          # ← gitignored, Prisma 7 output
│   └── client/
├── prisma.config.ts                    # ← NEW in v7 — datasource URL lives here
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/
│   │   ├── filters/
│   │   │   └── all-exceptions.filter.ts
│   │   ├── guards/
│   │   │   ├── session.guard.ts        # Validates Better Auth cookie via Prisma
│   │   │   ├── widget-origin.guard.ts
│   │   │   └── widget-throttle.guard.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── public.decorator.ts
│   │   ├── middleware/
│   │   │   └── public-cors.middleware.ts   # Open CORS for /v1/chat/*
│   │   ├── errors/
│   │   │   └── domain.errors.ts
│   │   ├── validators/
│   │   │   └── is-hostname.validator.ts
│   │   └── utils/
│   │       └── slugify.ts
│   ├── config/
│   │   ├── env.validation.ts           # Zod
│   │   └── configuration.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts           # Uses PrismaPg adapter
│   ├── modules/
│   │   ├── auth/                       # Session lookup service (no controllers)
│   │   │   ├── auth.module.ts
│   │   │   └── auth.service.ts
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   └── dto/
│   │   ├── companies/
│   │   ├── widgets/
│   │   ├── openai/
│   │   ├── chat/                       # Public widget API
│   │   └── conversations/
│   └── health/
│       ├── health.module.ts
│       └── health.controller.ts
├── test/
├── .env.example
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
└── package.json
```

Key v7 / Better Auth differences from a typical NestJS layout:
- `prisma.config.ts` at the project root (Prisma 7 requirement)
- `generated/client/` instead of `node_modules/@prisma/client`
- `auth/` has **no controllers** — auth lives in Next.js / Better Auth
- A global `SessionGuard` (not `JwtAuthGuard`)

### Module conventions

- One folder per **feature module** under `src/modules/`.
- Every module exports a `*.module.ts` (declares providers, imports), `*.controller.ts` (routes), `*.service.ts` (business logic), and `dto/` (input shapes).
- Cross-cutting concerns (filters, guards, decorators, pipes) live under `src/common/`.
- Database access goes through the shared `PrismaService` (singleton).

## Widget layout (`packages/widget/`)

```
packages/widget/
├── src/
│   ├── index.ts          # Entry point; reads <script data-widget-id="...">
│   ├── ui.ts             # Render bubble + chat panel (vanilla DOM)
│   ├── api.ts            # fetch() wrapper for POST /v1/chat/message
│   ├── state.ts          # Session ID in localStorage
│   ├── styles.ts         # Inline CSS string (no external CSS file)
│   └── types.ts
├── build.ts              # esbuild config – bundles to dist/widget.js (IIFE)
├── dist/                 # Generated; served by Next.js /public or CDN
├── package.json
└── tsconfig.json
```

### How the widget is served

Two options:
1. **Simplest (MVP):** `pnpm --filter widget build` copies `dist/widget.js` into `apps/web/public/widget.js`. Users embed:
   ```html
   <script src="https://app.example.com/widget.js" data-widget-id="WIDGET_ID" async></script>
   ```
2. **Later:** push to a CDN (Cloudflare R2, AWS S3) for global delivery.

We use option 1 for MVP. Details in [29 – Embeddable Widget Script](./29-embeddable-widget-script.md).

## Conventions across the repo

- **TypeScript strict mode** everywhere (`"strict": true`, `"noUncheckedIndexedAccess": true`).
- **No `any`** unless commented with `// eslint-disable-next-line` + reason.
- **Absolute imports** via `@/` (Next.js) and `src/` paths (Nest tsconfig).
- **kebab-case** for filenames, **PascalCase** for components & classes, **camelCase** for vars.
- **One default export per file** for React components and Nest controllers.
- Prefer **named exports** for services and utilities.
