# Support AI

Multi-tenant AI chat-widget SaaS. See `docs/README.md` for the full architecture, and `docs/00-mvp-overview.md` for the MVP scope.

## Quick start

```powershell
pnpm install
pnpm --filter api dlx prisma@latest migrate dev
pnpm --filter widget build
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/v1
- Swagger: http://localhost:4000/docs
