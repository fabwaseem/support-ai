# 01 – Tech Stack

This is the **complete list** of technologies, libraries, and versions used in the MVP. We always use **the latest stable** of each package — install via CLI commands so versions are pinned to whatever is current at install time, not hardcoded numbers.

> Rule of thumb: never type a version number by hand. Always install with the CLI (`pnpm dlx`, `pnpm add`, `pnpm dlx shadcn@latest add`, etc.). The package.json keeps the truth.

## Runtime & tooling

| Tool | Version | Notes |
|---|---|---|
| **Node.js** | `>=20.11` (LTS) | Required by Next.js 15 & NestJS 11 |
| **pnpm** | `>=9` | Monorepo workspaces |
| **TypeScript** | `^5.6` | Strict mode everywhere |
| **PostgreSQL** | `>=15` (local install, **not Docker**) | Default user `postgres`, password `root` |

## Frontend (`apps/web`)

| Package | Purpose |
|---|---|
| `next` (latest, 15.x) | App Router, server components, route handlers |
| `react`, `react-dom` (latest, 19.x) | UI |
| `typescript` | Types |
| **`tailwindcss@4`** | **v4 — CSS-first config, no `tailwind.config.ts`** |
| `@tailwindcss/postcss` | v4 PostCSS plugin |
| `tw-animate-css` | Animations (replaces `tailwindcss-animate` in v4) |
| `class-variance-authority` (`cva`) | Variant styling (used by shadcn) |
| `clsx`, `tailwind-merge` | `cn()` utility |
| `lucide-react` | Icons |
| `shadcn` (CLI) | Component scaffolding |
| `@radix-ui/*` | Underlying primitives (added by shadcn) |
| **`better-auth`** | Authentication (email/password + Google OAuth) |
| **`@better-auth/prisma-adapter`** | Persists Better Auth users/sessions to Postgres |
| `zod` | Form & DTO validation |
| `react-hook-form` | Forms |
| `@hookform/resolvers` | Connects zod ↔ RHF |
| `sonner` | Toast notifications |
| `next-themes` | Dark/light mode (optional in MVP) |
| `@tanstack/react-query` | Server state caching for dashboard |
| `axios` | HTTP client to call NestJS |
| `date-fns` | Date formatting |

### Dev-only (frontend)
- `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`

## Backend (`apps/api`)

| Package | Purpose |
|---|---|
| `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express` (latest, 11.x) | Framework |
| `@nestjs/config` | `.env` loader with validation |
| `@nestjs/throttler` | Rate limiting |
| `@nestjs/swagger` | OpenAPI/Swagger docs |
| `class-validator`, `class-transformer` | DTO validation |
| **`prisma`, `@prisma/client` (v7+)** | **ORM — v7 requires `prisma-client` generator and a driver adapter** |
| **`@prisma/adapter-pg`** | **Required driver adapter for Postgres in Prisma 7** |
| **`pg`** | Native Postgres driver (used by the adapter) |
| **`@prisma/config`** | Loads `prisma.config.ts` |
| `helmet` | Secure HTTP headers |
| `cookie-parser` | Parse cookies forwarded from the dashboard |
| `nestjs-pino`, `pino`, `pino-http`, `pino-pretty` | Structured logging |
| `openai` | OpenAI SDK |
| `nanoid` | Generating widget public keys |
| `zod` | Env schema validation |

> NestJS does **not** ship its own auth. Authentication is centralized in Next.js via Better Auth. NestJS reads Better Auth's `session` table via Prisma to validate the bearer token. See [22 – Auth Module](./22-backend-auth-module.md).

### Dev-only (backend)
- `@nestjs/cli`, `@nestjs/testing`, `jest`, `ts-jest`, `supertest`, `eslint`, `prettier`

## Widget (`packages/widget`)

| Package | Purpose |
|---|---|
| `typescript` | Types |
| `esbuild` | Bundle to single `widget.js` (IIFE) |
| `tsx` | Run the build script in TS |

The widget itself is vanilla TS — no framework — to stay under 10 KB gzipped.

## External services

| Service | Used for |
|---|---|
| **OpenAI API** | Chat completions (`gpt-4o-mini` by default) |
| **Google Cloud Console** | OAuth client for "Sign in with Google" (via Better Auth) |
| **Local PostgreSQL** | Primary database (default `postgres`/`root`) |

## Why these choices (vs. the original draft)

- **Tailwind v4**: ~5× faster engine, zero-JS config (`@theme` in CSS), no `tailwind.config.ts` file. shadcn already supports it.
- **Prisma v7**: required driver adapters (no more Rust query engine binary), `prisma.config.ts` replaces inline `url` in `schema.prisma`, generator outputs to a path you control (`./generated/client`). Smaller bundles, better edge support.
- **Better Auth**: framework-agnostic, supports Google/GitHub/etc. out of the box, Prisma adapter for the same Postgres DB. Replaces our hand-rolled JWT/bcrypt code.
- **No Docker for Postgres**: simpler dev loop, lower RAM use on Windows, fewer ports to juggle. Postgres is already installed locally.
- **Latest of everything**: stay on currently-supported versions to avoid upgrade debt.

## Install cheat-sheet (use CLI, not hand-pinned versions)

> All `pnpm dlx <tool>@latest …` calls below come from each step's own doc. Putting them here for orientation only.

```bash
# Monorepo
pnpm init
# (create pnpm-workspace.yaml as in step 02)

# Frontend scaffold
pnpm dlx create-next-app@latest apps/web

# shadcn (Tailwind 4 ready)
pnpm --filter web dlx shadcn@latest init
pnpm --filter web dlx shadcn@latest add button card input dialog form …

# Better Auth
pnpm --filter web add better-auth @better-auth/prisma-adapter
pnpm --filter web dlx @better-auth/cli@latest init
pnpm --filter web dlx @better-auth/cli@latest generate
pnpm --filter web dlx @better-auth/cli@latest migrate

# Backend scaffold
pnpm dlx @nestjs/cli@latest new apps/api --strict --package-manager pnpm

# NestJS module/controller/service generation (use CLI throughout)
pnpm --filter api dlx @nestjs/cli@latest generate module modules/companies
pnpm --filter api dlx @nestjs/cli@latest generate controller modules/companies
pnpm --filter api dlx @nestjs/cli@latest generate service modules/companies

# Prisma 7
pnpm --filter api add prisma@latest @prisma/client@latest @prisma/adapter-pg pg @prisma/config
pnpm --filter api dlx prisma@latest init --datasource-provider postgresql
pnpm --filter api dlx prisma@latest migrate dev --name init
pnpm --filter api dlx prisma@latest generate
```

Specific install commands for the rest of the deps live in each step's own doc — always use `pnpm add` / `pnpm dlx`, never paste a version into `package.json` by hand.
