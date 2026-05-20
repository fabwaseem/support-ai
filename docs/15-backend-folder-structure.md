# 15 – Backend: Folder Structure & Conventions

## Final structure (full)

```
apps/api/src/
├── main.ts
├── app.module.ts
│
├── common/
│   ├── filters/
│   │   └── all-exceptions.filter.ts        # Uniform error JSON
│   ├── guards/
│   │   ├── session.guard.ts                # Validates Better Auth session cookie
│   │   ├── widget-origin.guard.ts          # Checks Origin against allowedOrigins
│   │   └── widget-throttle.guard.ts        # Per-widget rate limit
│   ├── decorators/
│   │   ├── public.decorator.ts             # @Public() — skip session check
│   │   └── current-user.decorator.ts       # @CurrentUser() → req.user
│   ├── middleware/
│   │   └── public-cors.middleware.ts       # Open CORS for /v1/chat/*
│   ├── errors/
│   │   └── domain.errors.ts
│   ├── validators/
│   │   └── is-hostname.validator.ts
│   ├── dto/
│   │   └── pagination.dto.ts
│   └── utils/
│       └── slugify.ts
│
├── config/
│   ├── env.validation.ts                   # Zod
│   └── configuration.ts
│
├── prisma/
│   ├── prisma.module.ts
│   └── prisma.service.ts                   # PrismaPg adapter (Prisma 7)
│
├── modules/
│   ├── auth/                               # No controllers — session lookup only
│   │   ├── auth.module.ts
│   │   └── auth.service.ts                 # getUserFromSessionToken()
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts             # /v1/users/me
│   │   ├── users.service.ts
│   │   └── dto/
│   │       └── update-user.dto.ts
│   ├── companies/
│   │   ├── companies.module.ts
│   │   ├── companies.controller.ts         # /v1/companies
│   │   ├── companies.service.ts
│   │   └── dto/
│   ├── widgets/
│   │   ├── widgets.module.ts
│   │   ├── widgets.controller.ts           # /v1/companies/:c/widgets + /v1/widgets/:id
│   │   ├── widgets.service.ts
│   │   └── dto/
│   ├── openai/
│   │   ├── openai.module.ts
│   │   ├── openai.service.ts               # Wraps openai SDK
│   │   └── types.ts
│   ├── chat/
│   │   ├── chat.module.ts
│   │   ├── chat.controller.ts              # /v1/chat/message  (PUBLIC)
│   │   ├── chat.service.ts
│   │   └── dto/
│   └── conversations/
│       ├── conversations.module.ts
│       ├── conversations.controller.ts     # /v1/widgets/:id/conversations
│       ├── conversations.service.ts
│       └── dto/
│
└── health/
    ├── health.module.ts
    └── health.controller.ts
```

## Naming conventions

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case | `companies.controller.ts` |
| Classes | PascalCase | `CompaniesController` |
| Methods | camelCase | `findById()` |
| DTO files | `<verb>-<noun>.dto.ts` | `create-company.dto.ts` |
| DTO classes | `<Verb><Noun>Dto` | `CreateCompanyDto` |
| Env variables | SCREAMING_SNAKE | `JWT_ACCESS_SECRET` |
| URL paths | kebab-case, plural | `/v1/companies`, `/v1/widgets/:id/conversations` |
| Route params | camelCase | `:companyId`, `:widgetId` |

## Module rules

1. **One responsibility per module.** Don't bundle Companies + Widgets.
2. **Controllers do nothing.** They:
   - Define the HTTP route
   - Validate input (via DTO + global `ValidationPipe`)
   - Call a service method
   - Return the result
3. **Services own the business logic** and talk to `PrismaService`.
4. **Services do not know about HTTP.** No `Request`/`Response` objects inside services. If a service needs the current user, accept it as an argument from the controller.
5. **DTOs are typed.** Both input (`CreateXDto`) and output (use `class-transformer`'s `@Expose()` or a plain `XEntity` type).

## Public API surface (v1)

All endpoints behind global prefix `/v1`. Documented in detail in [30 – API Reference](./30-api-endpoints-reference.md).

| Group | Auth | Endpoints |
|---|---|---|
| Health | public | `GET /health` |
| Users | session | `GET /users/me`, `PATCH /users/me` |
| Companies | session | `GET/POST/PATCH/DELETE /companies[/:id]` |
| Widgets | session | `GET/POST /companies/:c/widgets`, `GET/PATCH/DELETE /widgets/:id`, `POST /widgets/:id/verify` |
| Conversations | session | `GET /widgets/:id/conversations`, `GET /conversations/:id` |
| Chat | **public** | `POST /chat/message`, `GET /chat/widget/:publicKey`, `GET /chat/session/:publicKey/:sessionId` |

> Auth endpoints (signup/login/Google/refresh) **do not exist on NestJS** — they live in Next.js as Better Auth handlers at `/api/auth/[...all]`.

## Default guard

We register `SessionGuard` globally via `APP_GUARD` so every route requires a valid Better Auth session by default. Public routes opt out with `@Public()`:

```ts
// app.module.ts
providers: [
  { provide: APP_GUARD, useClass: ThrottlerGuard },
  { provide: APP_GUARD, useClass: SessionGuard }, // applied after throttler
],
```

Guards run in registration order. Throttler first (cheap, no DB), then SessionGuard (DB lookup against the `session` table).

## Where each cross-cutting concern lives

| Concern | Location |
|---|---|
| HTTP error formatting | `common/filters/all-exceptions.filter.ts` |
| Prisma error mapping | `common/filters/prisma-exception.filter.ts` |
| Request logging | `nestjs-pino` (auto) |
| Validation | global `ValidationPipe` in `main.ts` |
| Auth | `SessionGuard` (global, reads Better Auth cookie) + `@Public()` opt-out |
| Rate limit | `ThrottlerGuard` (global) |
| Origin check (widget) | `WidgetOriginGuard` applied per-controller |
| Multi-tenant scoping | `CompanyAccessGuard` applied per-controller |
| OpenAPI docs | `@nestjs/swagger` in `main.ts` |

## Next

→ [16 – Database & Prisma](./16-backend-database-prisma.md)
