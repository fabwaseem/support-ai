# 31 – Local Development

## One-time setup

```powershell
# 1. Install dependencies
pnpm install

# 2. Copy env templates
copy apps\api\.env.example apps\api\.env
copy apps\web\.env.example apps\web\.env.local

# 3. Create the database (PostgreSQL is installed locally, password = root)
psql -U postgres -h localhost -c "CREATE DATABASE supportai;"

# 4. Run migrations (creates Better Auth + business tables)
pnpm --filter api dlx prisma@latest migrate dev

# 5. (Optional) Seed
pnpm --filter api dlx prisma@latest db seed
```

> **No Docker**. PostgreSQL is already installed natively on Windows. Default superuser: `postgres`, password: `root`.

## PostgreSQL is already installed

This project assumes Postgres runs on Windows with:

| Setting | Value |
|---|---|
| Host | `localhost` |
| Port | `5432` |
| Superuser | `postgres` |
| Password | `root` |
| Database | `supportai` (created above) |

If `psql` isn't in your PATH, add the Postgres `bin/` folder (typically `C:\Program Files\PostgreSQL\<version>\bin`) to your `PATH` environment variable.

### Useful local DB commands

```powershell
# Connect
psql -U postgres -h localhost -d supportai

# List tables (inside psql)
\dt

# Show row count of a table
SELECT COUNT(*) FROM "user";

# Drop & recreate (DANGER — wipes data)
psql -U postgres -h localhost -c "DROP DATABASE IF EXISTS supportai;"
psql -U postgres -h localhost -c "CREATE DATABASE supportai;"
```

## Daily workflow

Open one terminal at the repo root:

```powershell
pnpm dev
```

This runs all three workspace `dev` scripts in parallel:
- `apps/api` → http://localhost:4000
- `apps/web` → http://localhost:3000
- `packages/widget` → rebuilds `widget.js` on every change

Or run them separately in three terminals:

```powershell
pnpm --filter api dev
pnpm --filter web dev
pnpm --filter widget dev
```

## Service URLs

| Service | URL |
|---|---|
| Marketing site | http://localhost:3000 |
| Dashboard | http://localhost:3000/dashboard |
| API root | http://localhost:4000/v1 |
| Health | http://localhost:4000/v1/health |
| Swagger | http://localhost:4000/docs |
| Better Auth handler | http://localhost:3000/api/auth/* |
| Prisma Studio | http://localhost:5555 (`pnpm --filter api dlx prisma@latest studio`) |
| `widget.js` | http://localhost:3000/widget.js |

## Google login test

1. Configure Google credentials in `apps/web/.env.local` (see [03 – Environment Setup](./03-environment-setup.md))
2. Open http://localhost:3000/login
3. Click "Continue with Google"
4. Approve → you land on `/dashboard` with a session cookie
5. Open dev tools → Application → Cookies → see `better-auth.session_token`

## Testing the widget on a local HTML page

Create `apps/web/public/test.html` (already gitignored if you add it):

```html
<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Widget test</title></head>
  <body>
    <h1>Customer site</h1>
    <p>Look bottom-right.</p>
    <script
      src="/widget.js"
      data-widget-id="PASTE_YOUR_PUBLIC_KEY_HERE"
      async
    ></script>
  </body>
</html>
```

Open http://localhost:3000/test.html. The bubble should appear.

To test on an actual third-party site, expose both ports with [`ngrok`](https://ngrok.com/) or [`cloudflared`](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/):

```powershell
ngrok http 4000   # for API
ngrok http 3000   # for web + widget
```

…then update `WIDGET_API_URL` and rebuild the widget.

## Migrations (Prisma 7)

```powershell
# Create a new migration after editing schema.prisma
pnpm --filter api dlx prisma@latest migrate dev --name add_avatar_url

# Regenerate the client (writes to apps/api/generated/client)
pnpm --filter api dlx prisma@latest generate

# Apply pending migrations (CI/prod)
pnpm --filter api dlx prisma@latest migrate deploy

# Reset (drops all data!)
pnpm --filter api dlx prisma@latest migrate reset --force
```

Connection URL is **not** passed via flags — it lives in `apps/api/prisma.config.ts` and is loaded automatically.

## Common issues

### "PrismaClient is not generated" / wrong import
Prisma 7 outputs to `apps/api/generated/client`. Make sure you import from `"../../generated/client"`, not `"@prisma/client"`.

### "No adapter found"
Prisma 7 needs a driver adapter. `PrismaService` must pass `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })`.

### "OpenAI 401 unauthorized"
Check `OPENAI_API_KEY` in `apps/api/.env`. Must start with `sk-`.

### CORS error in the dashboard
Make sure `WEB_ORIGIN` in API matches the Next.js URL (`http://localhost:3000`), and the API has `credentials: true` in `enableCors`.

### Better Auth session cookie not sent to NestJS
- Frontend axios instance must have `withCredentials: true`
- API CORS must have `credentials: true`
- Cookie name should match: `better-auth.session_token` (dev) or `__Secure-better-auth.session_token` (prod)

### Widget shows but doesn't reply
Open browser devtools → Network → look at `POST /v1/chat/message`. Common causes:
- `WIDGET_API_URL` baked into `widget.js` is wrong → rebuild
- `OPENAI_API_KEY` invalid
- `allowedOrigins` set but doesn't include your test host

### `psql: command not found`
Add Postgres `bin/` to your PATH or call it with the full path: `& "C:\Program Files\PostgreSQL\16\bin\psql.exe"`.

### `password authentication failed for user "postgres"`
Make sure the password is `root` (per this project's convention). Reset with `ALTER USER postgres WITH PASSWORD 'root';` connected as superuser.

## VS Code workspace tips

`.vscode/settings.json` (repo-level, commit this):

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "files.associations": { "*.css": "tailwindcss" },
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"],
    ["cn\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"]
  ]
}
```

## Next

→ [32 – MVP Checklist](./32-mvp-checklist.md)
