# 32 – MVP Checklist

Use this as the single source of truth when reviewing whether the MVP is ready for first users.

## Foundation

- [ ] Monorepo set up with `pnpm` workspaces
- [ ] `apps/web`, `apps/api`, `packages/widget` exist
- [ ] All packages installed via CLI (`pnpm dlx create-next-app`, `pnpm dlx @nestjs/cli new`, `pnpm dlx shadcn add`, `pnpm dlx @better-auth/cli init`, `pnpm dlx prisma init`)
- [ ] `.env.example` files committed; real `.env` gitignored
- [ ] Local PostgreSQL (`postgres` / `root`) running, `supportai` database exists
- [ ] `pnpm dev` runs all three apps in parallel without errors
- [ ] TypeScript strict mode on in every package
- [ ] Tailwind v4 — no `tailwind.config.ts`, theme tokens live in `globals.css`
- [ ] Prisma 7 — `prisma.config.ts` exists, `generated/client` output present and gitignored

## Backend (NestJS)

- [ ] Boots without warnings (`pnpm --filter api dev`)
- [ ] `/v1/health` returns `{ ok: true }`
- [ ] Swagger UI available at `/docs` in dev
- [ ] Fails fast on missing/invalid env (Zod validation)
- [ ] Pino logs are pretty in dev, JSON in prod
- [ ] `x-request-id` header on every response
- [ ] Helmet headers present
- [ ] CORS configured for dashboard origin
- [ ] Global throttler enforces 100 req/min/IP
- [ ] Standard error JSON shape on every 4xx/5xx

### Auth (Better Auth in Next.js)
- [ ] Email signup, email login, Google login, sign-out all work
- [ ] Session cookie is HttpOnly + SameSite=Lax
- [ ] NestJS `SessionGuard` validates the cookie via the `session` table
- [ ] `@Public()` correctly bypasses the guard
- [ ] Expired sessions return 401 `INVALID_SESSION`

### Companies
- [ ] CRUD scoped to `ownerId`
- [ ] Slug auto-generated, unique
- [ ] Delete cascades to widgets/conversations/messages

### Widgets
- [ ] CRUD scoped via parent company ownership
- [ ] `publicKey` generated with `nanoid(24)`
- [ ] All appearance + AI + limit fields editable
- [ ] Verify-installation works against a public URL
- [ ] Verify rejects localhost/private IPs (SSRF safe)

### Chat (public)
- [ ] `GET /v1/chat/widget/:publicKey` returns appearance-only config
- [ ] `POST /v1/chat/message` creates conversation on first call, appends on subsequent
- [ ] Origin enforcement honors `allowedOrigins`
- [ ] Per-widget throttling enforced
- [ ] OpenAI errors → 503/504 with friendly codes
- [ ] Inactive widget → 403

### Conversations (dashboard)
- [ ] List paginated with `total`
- [ ] Detail includes messages in chronological order
- [ ] Delete cascade-removes messages

## Frontend (Next.js)

### Design system (docs/05b)
- [ ] `globals.css` has all three token layers (primitives, semantic `:root` + `.dark`, `@theme inline`)
- [ ] No `tailwind.config.ts` file in the repo
- [ ] No hex colors / hardcoded greys in component files (semantic tokens only)
- [ ] Inter (sans) and JetBrains Mono (mono) loaded via `next/font/google`
- [ ] `<ThemeToggle />` (light / dark / system) mounted in marketing header **and** dashboard top bar
- [ ] Every page renders correctly in **both** light and dark mode
- [ ] Focus-visible ring appears on every focusable element
- [ ] Body and UI text pass WCAG AA contrast in both modes
- [ ] `prefers-reduced-motion` honored (no animations on reduced-motion clients)

### Marketing
- [ ] `/` renders landing with hero, features, how-it-works, CTA, footer
- [ ] Mobile nav uses `Sheet`
- [ ] Lighthouse desktop ≥ 95

### Auth UI
- [ ] `/signup` and `/login` show **Continue with Google** + email form
- [ ] Google OAuth roundtrip lands on `/dashboard`
- [ ] Email signup creates `user`, `account`, `session` rows
- [ ] Middleware redirects unauthenticated users from `/dashboard/*` (checks Better Auth cookie)
- [ ] `useSession()` returns the user in client components
- [ ] Sign-out clears cookie and redirects to `/login`

### Dashboard shell
- [ ] Sidebar collapses to `Sheet` on mobile
- [ ] Company switcher lists companies + "Create new"
- [ ] User menu signs out
- [ ] `PageHeader` and `EmptyState` used consistently

### Companies
- [ ] Empty state for new users
- [ ] Create / edit / delete flows complete
- [ ] Delete confirmation requires typing company name

### Widgets
- [ ] Create form with sensible defaults + live preview
- [ ] Customize page has 3 tabs (Appearance, AI, Limits)
- [ ] Color picker works (hex + presets)
- [ ] Live preview updates on every change
- [ ] "Send test message" actually calls OpenAI
- [ ] Allowed-origins tag input validates hostnames
- [ ] Status toggle persists

### Embed page
- [ ] Snippet has correct `publicKey`
- [ ] Copy button works
- [ ] Framework tabs render tailored code for: HTML, Next.js (App), Next.js (Pages), React, Vue, Nuxt, SvelteKit, Astro, WordPress, Shopify, Wix, Webflow, GTM
- [ ] Verify-installation button reports correctly

### Conversations
- [ ] List shows last message preview, count, origin
- [ ] Transcript view shows full message history

## Widget (`packages/widget`)

- [ ] `pnpm --filter widget build` produces `dist/widget.js`
- [ ] Built file is copied/symlinked to `apps/web/public/widget.js`
- [ ] Single `<script>` tag with `data-widget-id` renders the bubble
- [ ] Sessions persist across reloads via `localStorage`
- [ ] No console errors on Chrome / Firefox / Safari
- [ ] Bundle ≤ 10 KB gzipped
- [ ] Renders on iOS Safari + Android Chrome
- [ ] `textContent` used everywhere (no XSS)

## End-to-end happy path

1. [ ] Visitor lands on `/`, clicks "Get started" → `/signup`
2. [ ] Signs up → redirected to `/companies/new`
3. [ ] Creates company → redirected to `/companies/:id`
4. [ ] Creates a widget → redirected to `/widgets/:id/install`
5. [ ] Copies the snippet → pastes in `test.html` → reloads → bubble appears
6. [ ] Sends a message in the bubble → AI replies within 5s
7. [ ] Reloads `test.html` → conversation restored from session
8. [ ] Returns to dashboard `/widgets/:id/conversations` → sees the new conversation
9. [ ] Opens transcript → reads both messages
10. [ ] Edits widget brand color in Customize → reloads `test.html` → bubble color updates

If every box is checked, the MVP is done.

## Pre-launch polish (optional but recommended)

- [ ] Favicon + open-graph image
- [ ] Privacy & terms pages
- [ ] Error-tracking (Sentry) on both apps
- [ ] Uptime monitor on `/v1/health`
- [ ] Plausible/PostHog basic analytics on marketing pages
- [ ] Sitemap + robots.txt
- [ ] GitHub Actions running `lint + typecheck + test` on PRs

## What's NEXT after MVP

These are documented in `deep-research-report.md` and should be picked up in this order:

1. **Knowledge base + RAG** — let users upload docs/PDFs/URLs, index with embeddings, ground replies
2. **Stripe billing** — subscription tiers (Starter $29, Growth $99)
3. **Conversation analytics** — deflection rate, CSAT, token usage
4. **Human handoff** — agents can join a live chat
5. **Shopify integration** — OAuth + order/customer lookup
6. **Multi-channel** — WhatsApp, Messenger, Email ingestion
7. **Team members** — invite agents to a company, roles & permissions
8. **Streaming responses** — SSE in the widget
