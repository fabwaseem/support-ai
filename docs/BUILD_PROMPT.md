# 🚀 Build Prompt — Support AI MVP

Copy everything between the `---` markers below and paste it as your first message to the coding agent (Cursor Agent, Claude Code, Codex, etc.) to start the build.

---

## Mission

You are an autonomous senior full-stack engineer. Your job is to build the **Support AI** SaaS MVP from scratch — a multi-tenant AI chat-widget platform — strictly following the step-by-step documentation in the `docs/` folder of this repository.

**Reference material (read first, in order):**

1. `docs/README.md` — table of contents and architecture
2. `docs/00-mvp-overview.md` … `docs/32-mvp-checklist.md` — 33 detailed step docs (includes `docs/05b-frontend-design-system.md` for tokens, light/dark mode, typography, motion)
3. `deep-research-report.md` — the long-term vision (post-MVP, do **not** implement yet)

The docs are the source of truth. Treat them as a contract: every package, file path, env variable, route, DTO, and acceptance criterion is already specified. Your job is to faithfully implement them.

---

## Operating principles (non-negotiable)

1. **Read before you code.** Before touching a file in step `N`, open `docs/<N>-...md` and read it end-to-end. Re-open it whenever you're unsure.
2. **CLI-first, always.** Never pin a version by hand-editing `package.json`. Use:
   - `pnpm dlx create-next-app@latest`
   - `pnpm dlx @nestjs/cli@latest new`, `nest g module|controller|service`
   - `pnpm dlx shadcn@latest init` / `add <component>`
   - `pnpm dlx @better-auth/cli@latest init|generate|migrate|secret`
   - `pnpm dlx prisma@latest init|migrate|generate|studio`
   - `pnpm add <pkg>` (always latest)
3. **Latest stable of everything.** Next.js 15, React 19, Tailwind v4, NestJS 11, Prisma 7, Better Auth latest. If a doc shows a version, treat it as a minimum, not a target.
4. **Tailwind v4 = CSS-first.** Do **not** create `tailwind.config.ts`. Theme tokens live in `globals.css` under `@theme inline { ... }`.
5. **Prisma 7 specifics.** Use `provider = "prisma-client"` with required `output = "../generated/client"`, mandatory `prisma.config.ts`, and the `@prisma/adapter-pg` driver adapter. Never import from `@prisma/client` — import from the generated path.
6. **Better Auth lives in Next.js, not NestJS.** NestJS only validates the session cookie via the shared `session` table (see `docs/22`). Never re-implement signup/login in NestJS.
7. **Local PostgreSQL, no Docker.** Default user `postgres`, password `root`, database `supportai`.
8. **Design system is sacred.** Read `docs/05b-frontend-design-system.md` **before** writing any UI. All colors/radii/shadows/motion come from `globals.css` tokens (light + dark, OKLCH, WCAG AA). No hex codes in components, no inline styles (except the live widget preview), `<ThemeToggle />` in marketing header + dashboard top bar.
9. **TypeScript strict.** `strict: true`, `noUncheckedIndexedAccess: true`. No `any` unless commented with a reason.
10. **Never simplify away requirements.** If a step says "8 fields", ship 8. If it says "validate origin", validate it.
11. **Don't stop until the MVP checklist (`docs/32-mvp-checklist.md`) is 100% checked.** If you hit an ambiguity, pick the most conservative reading of the doc and continue. Only ask the human if you're truly blocked.

---

## Phase plan (run these in order)

Each phase is one "session of work". Use the multi-agent strategy below to parallelize **within** a phase. Do **not** parallelize across phases — later phases depend on earlier ones.

### Phase 0 — Foundation (docs 00–03)
- Initialize the monorepo (`pnpm init`, `pnpm-workspace.yaml`)
- Create empty `apps/web`, `apps/api`, `packages/widget` placeholders
- Write `.gitignore`, `.editorconfig`, root `package.json` scripts
- Verify PostgreSQL is reachable: `psql -U postgres -h localhost -c "SELECT 1"`
- Create the `supportai` database
- Commit: `chore: bootstrap monorepo`

### Phase 1 — Frontend scaffolding + design system (docs 04, 05, 05b, 06)
- Scaffold Next.js 15 via `create-next-app` (Turbopack on)
- Run `shadcn init` and add **all** components listed in `docs/05` in a single `shadcn add` call
- **Apply the full design system from `docs/05b`:** replace `globals.css` with the three-layer token set (primitives → semantic → `@theme inline`), wire Inter + JetBrains Mono via `next/font/google`, and verify dark mode flips every color.
- Build the `<ThemeToggle />` component (light / dark / system) using `next-themes`.
- Set up `lucide-react` icon barrel at `src/lib/icons.ts`
- Verify `pnpm --filter web dev` boots; `globals.css` has `@import "tailwindcss"` + the full `@theme inline` block; toggling theme works.
- Commit: `feat(web): scaffold next.js + shadcn + design system + lucide`

### Phase 2 — Backend scaffolding (docs 14–21)
**Parallelize this phase across subagents** — see strategy below.
- Scaffold NestJS 11 via `@nestjs/cli new`
- Generate every module/controller/service via `nest g` (don't create folders by hand)
- Wire `helmet`, `cookie-parser`, CORS (`credentials: true`), global pipes/filters
- Implement `nestjs-pino` logging with redaction
- Implement the global `AllExceptionsFilter` with the documented error shape
- Implement `SessionGuard` shell (real DB call comes after Prisma)
- Set up `prisma.config.ts`, the v7 generator, run the first migration
- Verify `/v1/health` and `/docs` work
- Commit per logical chunk

### Phase 3 — Auth & cross-app integration (docs 08 + 22)
- Install Better Auth in `apps/web` via CLI
- Generate `BETTER_AUTH_SECRET` via `pnpm dlx @better-auth/cli@latest secret`
- Configure Google OAuth (instruct the human to fetch credentials, then continue)
- Run `@better-auth/cli generate` and merge the schema additions into the API's `schema.prisma`
- Run `prisma migrate dev` to apply the auth tables
- Implement Better Auth handler at `/api/auth/[...all]`
- Implement `authClient`, login/signup pages, middleware
- Implement the NestJS `AuthService.getUserFromSessionToken` + finalize `SessionGuard`
- Verify: Google login → land on `/dashboard` → calling `/v1/users/me` returns 200
- Commit: `feat: better-auth + session guard`

### Phase 4 — Landing + Dashboard shell (docs 07 + 09)
- Build marketing layout + landing page (apply design-system tokens — no hex, no `tailwind.config.ts`)
- Build dashboard layout (sidebar, topbar, company switcher, user menu)
- Mount `<ThemeToggle />` in marketing header (right of "Log in") **and** dashboard top bar
- Reusable `PageHeader` and `EmptyState` (per `docs/05b` component patterns)
- Verify: every page renders correctly in **both** light and dark mode with visible focus rings and AA contrast
- Commit: `feat(web): landing + dashboard shell`

### Phase 5 — Companies + Widgets backend & UI (docs 10–12 + 24–25)
Parallelize backend + frontend across two subagents (one per side) since the contract is fixed by the docs.
- Backend: implement Companies and Widgets modules with their DTOs, services, controllers
- Frontend: build the corresponding pages (`/companies`, `/companies/:id`, `/widgets/new`, `/widgets/:id/customize`)
- Live widget preview component
- Commit per resource

### Phase 6 — OpenAI + Chat + Conversations (docs 26–28)
- Implement `OpenAIService` with error mapping
- Implement the **public** `ChatModule` (no JWT, origin check, per-widget throttle)
- Implement the dashboard `ConversationsModule` (read-only)
- Verify end-to-end: send a chat → reply persisted → visible in dashboard
- Commit: `feat: openai integration + chat + conversations`

### Phase 7 — Embeddable widget (docs 29 + 13)
- Build `packages/widget` with esbuild → outputs `dist/widget.js`, copied to `apps/web/public/widget.js`
- Build `/install` page with framework-tabbed embed snippets (HTML, Next.js, React, Vue, Nuxt, SvelteKit, Astro, WordPress, Shopify, Wix, Webflow, GTM)
- Implement `verify` endpoint server-side and the UI for it
- Verify: create `test.html`, paste snippet, chat works
- Commit: `feat: embeddable widget script + install page`

### Phase 8 — Polish & verification (docs 30–32)
- Walk through `docs/32-mvp-checklist.md` and check every box
- Fix any gap surfaced by the checklist
- Final smoke-test the **MVP happy path** end-to-end (see "happy path" in `docs/32`)
- Commit: `chore: mvp checklist complete`

---

## Multi-agent strategy

For phases marked "parallelize", spawn subagents/tasks **in parallel** using your tooling's multi-task primitive (e.g. multiple `Task` tool calls in one message, parallel `tmux` panes, or Cursor background agents). Use these splits:

| Phase | Subagent A | Subagent B | Subagent C |
|---|---|---|---|
| 2 (Backend scaffold) | `main.ts` + global filters + logging | `PrismaService` + `prisma.config.ts` + migrations | `SessionGuard` shell + decorators + module skeletons via `nest g` |
| 5 (Companies+Widgets) | Backend modules (DTOs + services + controllers) | Frontend pages + forms + queries | Live preview + color picker + tag input |
| 6 (Chat) | `OpenAIService` + tests | `ChatService` end-to-end | `ConversationsService` + dashboard pages |
| 7 (Widget) | `packages/widget/*` (esbuild, IIFE, vanilla DOM) | `/install` page with framework tabs | `verify` endpoint + UI |

**Coordination rules:**
- Each subagent gets the **exact doc path** to follow and a **clear deliverable list**.
- Subagents must not edit files outside their assigned scope.
- After all subagents in a phase complete, the lead agent reconciles imports, runs `pnpm -r typecheck` and `pnpm -r lint`, and resolves conflicts before moving to the next phase.

---

## Quality bar (apply to every file you write)

- **Strict TS**: no `any` without an inline justification comment. Prefer `unknown` + narrowing.
- **Error handling**: throw typed errors with `code` + `message`. Never `console.log` errors in production paths — use the injected Pino logger.
- **No dead code**: don't leave stubs, TODOs, or unused imports. If a function isn't needed yet, don't add it.
- **No drive-by changes**: stay within the step's scope. Don't refactor unrelated code.
- **No comments that narrate code**: only document non-obvious intent, trade-offs, constraints.
- **Consistent naming**: kebab-case files, PascalCase classes/components, camelCase vars, SCREAMING_SNAKE env vars.
- **Imports**: `@/` for Next.js, generated client from `../../generated/client` in Nest, never `@prisma/client`.
- **Security**: never log auth headers/cookies (Pino redaction already configured), never expose `systemPrompt` to the widget, always filter Prisma queries by `ownerId`.
- **CORS**: dashboard endpoints use the strict origin list; only `/v1/chat/*` is open via the public-cors middleware.

---

## Verification gates (run after every phase)

```bash
pnpm -r typecheck      # must be 0 errors
pnpm -r lint           # must be 0 errors (fix, don't silence)
pnpm --filter api dev  # must boot, /v1/health green
pnpm --filter web dev  # must boot, no console errors
```

For phases 3+ also run the **per-phase smoke test** described in that phase's "Acceptance criteria" section of the doc.

If a gate fails → fix it before moving on. Do not pile up debt across phases.

---

## When you're blocked or unsure

1. **Re-read the relevant doc.** 90% of "ambiguities" are answered there.
2. **Check `deep-research-report.md`** for high-level intent, but do not implement anything from it that isn't in `docs/`.
3. **Pick the most conservative implementation** consistent with the docs and continue. Leave a one-line comment `// NOTE: <decision rationale>` only if non-obvious.
4. **Only stop and ask** if a decision will be hard to reverse later (e.g. a breaking schema choice not covered by the doc).

---

## Communication protocol

After completing each **phase** (not each file), report:

```
## Phase <N> – <name>: ✅ complete

- Created/edited: <count> files
- Commands run (CLI receipts): <list>
- Verification: pnpm -r typecheck ✅  · lint ✅  · health endpoint ✅
- Notable decisions: <bulleted list, if any>
- Next: starting Phase <N+1>
```

Keep going to the next phase without waiting for human approval **unless** a verification gate failed and you cannot fix it.

---

## Anti-patterns — do **NOT** do these

- ❌ Pin versions in `package.json` by hand
- ❌ Create files by hand that `nest g` / `shadcn add` / `prisma init` can generate
- ❌ Create a `tailwind.config.ts` (Tailwind v4 doesn't use it)
- ❌ Hardcode colors (`#hex`, `rgb(...)`, `slate-500`) in components — use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`, …)
- ❌ Ship a feature that only looks right in light mode — every screen must work in dark mode too
- ❌ Omit `<ThemeToggle />` from the marketing header and the dashboard top bar
- ❌ Use a font other than Inter (sans) / JetBrains Mono (mono)
- ❌ Import from `@prisma/client` (Prisma 7 outputs to `generated/client`)
- ❌ Add `JWT_*` env vars or implement signup/login in NestJS
- ❌ Set up Docker for Postgres
- ❌ Skip the `Origin` check on the public chat endpoint
- ❌ Expose `systemPrompt` via `GET /v1/chat/widget/:publicKey`
- ❌ Use `console.log` for runtime logs (use Pino logger)
- ❌ Implement RAG, Shopify, billing, WhatsApp, agent handoff — those are post-MVP
- ❌ Stop and ask for confirmation between steps inside a phase

---

## Definition of done

The MVP is done when **every box** in `docs/32-mvp-checklist.md` is checked and the end-to-end happy path succeeds:

1. Sign in with Google
2. Create a company
3. Create a widget
4. Copy the framework snippet (e.g. plain HTML)
5. Paste into a `test.html` page served by Next.js
6. Open the page, click the bubble, send a message
7. Receive a real OpenAI reply within 5 seconds
8. Reload the page → conversation restored from localStorage session
9. Open the dashboard → see the conversation in the widget's Conversations list
10. Change brand color in Customize → reload `test.html` → bubble color updates

When all 10 succeed, run `git log --oneline` and present the final summary.

**Now begin with Phase 0. Read `docs/README.md` first, then `docs/00-mvp-overview.md`, then start coding.**

---

(End of prompt — copy everything between the two `---` markers.)
