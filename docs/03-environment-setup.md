# 03 – Environment Setup

## Prerequisites

| Tool | How to install (Windows) | Verify |
|---|---|---|
| **Node.js 20 LTS** | https://nodejs.org/ | `node -v` |
| **pnpm 9+** | `corepack enable && corepack prepare pnpm@latest --activate` | `pnpm -v` |
| **PostgreSQL 15+** | https://www.postgresql.org/download/windows/ (Stack Builder optional) | `psql --version` |
| **Git** | https://git-scm.com/ | `git --version` |

> **No Docker required.** Postgres runs locally on Windows (it's already installed on this machine — default user `postgres`, password `root`).

### Recommended VS Code extensions

- ESLint (`dbaeumer.vscode-eslint`)
- Prettier (`esbenp.prettier-vscode`)
- Prisma (`Prisma.prisma`)
- Tailwind CSS IntelliSense (`bradlc.vscode-tailwindcss`)
- PostgreSQL (`ckolkman.vscode-postgres`) — optional, browses local DBs

## Local PostgreSQL setup

PostgreSQL is installed on Windows with these defaults:

| Setting | Value |
|---|---|
| Host | `localhost` |
| Port | `5432` |
| Superuser | `postgres` |
| Password | `root` |

### Create the project database (one-time)

Open PowerShell (or the **SQL Shell (psql)** that ships with PostgreSQL):

```powershell
# Connect as the postgres superuser
psql -U postgres -h localhost

# Inside psql, create the database for this project:
CREATE DATABASE supportai;
\q
```

That's the only DB-level setup needed — Prisma will create all tables.

### Verify

```powershell
psql -U postgres -h localhost -d supportai -c "SELECT 1"
```

Should print `1` and exit cleanly.

## Environment variables

Each app has its own `.env`. We commit `.env.example` files only.

### Root `.gitignore` must include

```
node_modules
.next
dist
generated
.env
.env.local
*.log
```

> `generated` is needed for Prisma 7's required `output` path (see step 16).

### Backend `apps/api/.env`

```env
# Server
NODE_ENV=development
PORT=4000
APP_URL=http://localhost:4000
WEB_ORIGIN=http://localhost:3000

# Database (local Postgres, default credentials on this machine)
DATABASE_URL=postgresql://postgres:root@localhost:5432/supportai?schema=public

# Better Auth (read by the NestJS guard to validate sessions stored in the same DB)
# No secrets needed here; NestJS just queries the `session` table via Prisma.

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_DEFAULT_MODEL=gpt-4o-mini

# Logging
LOG_LEVEL=debug
```

### Frontend `apps/web/.env.local`

```env
# Public (exposed to browser — prefix with NEXT_PUBLIC_)
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Server-only — used by Next.js route handlers / Better Auth
API_URL=http://localhost:4000
DATABASE_URL=postgresql://postgres:root@localhost:5432/supportai?schema=public

# Better Auth
BETTER_AUTH_SECRET=replace-with-32-byte-random-secret
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID=...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
```

> **Both `apps/web` and `apps/api` share the same `DATABASE_URL`** — Better Auth writes the user/session tables from the Next.js side; NestJS reads them via Prisma. They use the same Postgres database.

### Widget – no env

The widget reads `data-widget-id` from its own `<script>` tag. The API URL is baked in at build time via esbuild's `define`. Set `WIDGET_API_URL` only when running the widget build:

```powershell
$env:WIDGET_API_URL = "http://localhost:4000"; pnpm --filter widget build
```

## Generating secrets

```powershell
# 32-byte random secret for BETTER_AUTH_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Or use Better Auth's CLI:

```powershell
pnpm dlx @better-auth/cli@latest secret
```

## Google OAuth credentials (one-time)

To enable "Sign in with Google":

1. Go to https://console.cloud.google.com/apis/credentials
2. **Create OAuth 2.0 Client ID** → Web application
3. **Authorized JavaScript origins**:
   - `http://localhost:3000`
4. **Authorized redirect URIs**:
   - `http://localhost:3000/api/auth/callback/google`
5. Copy the **Client ID** and **Client Secret** into `apps/web/.env.local`

(For production, repeat with your real domain and add it to the same OAuth client.)

## Validating env at startup

Both apps must **fail fast** if required env vars are missing.

- **NestJS:** Zod schema in `src/config/env.validation.ts` (see [17 – Config & Environment](./17-backend-config-env.md)).
- **Next.js:** `src/lib/env.ts` exports a parsed `env` object; importing it server-side throws on missing vars.
- **Better Auth:** boots with throws if `BETTER_AUTH_SECRET` or Google credentials are missing.

## Cloud / hosted alternatives (later)

| Concern | MVP (local) | Production option |
|---|---|---|
| Postgres | Local install on Windows | Neon, Supabase, AWS RDS |
| API hosting | `pnpm dev` | Render, Fly.io, Railway, AWS ECS |
| Web hosting | `pnpm dev` | Vercel |
| Widget CDN | served from Next.js `/public` | Cloudflare R2 |
| Logs | stdout | Logtail, Datadog |

## Quick start sequence (sanity check)

After completing docs 04–28 the following should succeed:

```powershell
# 1. install deps (root)
pnpm install

# 2. ensure database exists
psql -U postgres -h localhost -c "CREATE DATABASE supportai;" 2>$null

# 3. generate Prisma client & run migrations
pnpm --filter api dlx prisma@latest migrate dev

# 4. generate Better Auth tables (writes to same DB)
pnpm --filter web dlx @better-auth/cli@latest migrate --yes

# 5. run all apps
pnpm dev
```

- `http://localhost:3000` → marketing site
- `http://localhost:3000/dashboard` → dashboard (after Google login)
- `http://localhost:4000/v1/health` → `{ ok: true }`
- `http://localhost:4000/docs` → Swagger UI
