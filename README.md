# Support AI

A multi-tenant AI chat-widget platform. Sign up, create a company and a widget, paste one `<script>` tag on any website, and visitors chat with an OpenAI-powered assistant through a branded bubble. Conversations are stored and visible in a dashboard.

## What is in the repo

| Path | What it is |
|---|---|
| `apps/web` | Next.js 16 app: marketing site, auth pages and the dashboard (companies, widgets, conversations) |
| `apps/api` | NestJS 11 API with Prisma 7 and PostgreSQL. Modules: auth, users, companies, widgets, chat, conversations, knowledge, rag, storage, analytics, openai, health |
| `packages/widget` | The embeddable chat widget script (vanilla TypeScript, built to a single `widget.js`) |
| `docs` | Step-by-step build documentation, from stack choices to the API reference |

## Features

- Email and Google sign-in with Better Auth (the API validates the shared session)
- Companies with many widgets each; per-widget name, colours, position, welcome message, system prompt and model
- Copy-paste embed snippet and a self-contained widget script
- Chat endpoint backed by OpenAI, with conversations and transcripts stored in PostgreSQL
- Knowledge base and retrieval modules, and S3-compatible file storage (AWS S3, Cloudflare R2, MinIO)
- Swagger docs for the API

## Quick start

Requirements: Node.js 20+, pnpm, a local PostgreSQL database.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env      # fill in values, see below
pnpm --filter api exec prisma migrate dev
pnpm --filter widget build
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/v1
- Swagger: http://localhost:4000/docs

## Environment variables (`apps/api/.env`)

`NODE_ENV`, `PORT`, `APP_URL`, `WEB_ORIGIN`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`, `OPENAI_DEFAULT_MODEL`, `LOG_LEVEL`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE`, `S3_PUBLIC_URL`. The web app has its own validated env in `apps/web/src/lib/env.ts`. See `apps/api/.env.example` for the full annotated list.

## Deploy

Needs a Next.js host for `apps/web`, a Node host for `apps/api`, PostgreSQL, an OpenAI API key and an S3-compatible bucket. A hosted demo is not deployed because it needs those credentials.

## License

MIT, see [LICENSE](LICENSE).

Built by [Waseem Anjum](https://fabwaseem.com).
