# 21 – Backend: Security (CORS, Helmet, Throttling, Secrets)

## Overview

| Concern | Mitigation |
|---|---|
| XSS via HTTP headers | `helmet` |
| Token theft (XSS) | Better Auth session cookie is `HttpOnly + Secure + SameSite=Lax` (set by Next.js) |
| CSRF on dashboard requests | SameSite=Lax cookie + CORS allowlist + double-checked on server |
| Brute-force login | Better Auth's built-in rate limit on `/api/auth/sign-in/*` |
| Abuse of public chat endpoint | Per-widget throttling + `Origin` enforcement |
| Mass-assignment | `whitelist + forbidNonWhitelisted` in ValidationPipe |
| SQL injection | Prisma (parameterized queries) |
| Open redirect | Don't accept arbitrary URLs in any 302 |
| Path traversal | We never serve user files |
| Secrets in logs | Pino redaction (step 18) |
| Secret leakage in errors | Custom filter sanitizes 500 messages (step 19) |

## CORS

```ts
// main.ts
app.enableCors({
  origin: env.WEB_ORIGIN.split(","), // e.g. "http://localhost:3000,https://app.support-ai.com"
  credentials: true,                 // allow refresh-token cookie
});
```

The **public chat endpoint** at `/v1/chat/*` needs to be reachable from *any* origin (the customer's website). We handle that separately by overriding CORS in the chat controller:

```ts
// chat.controller.ts
@Controller({ path: "chat", version: "1" })
export class ChatController {
  // For these routes, CORS is fully open because:
  // - We validate `widgetId` + `Origin` against `allowedOrigins` server-side
  // - There are no cookies involved (the widget uses fetch without credentials)
}
```

To allow public CORS for just `/v1/chat/*`, we can do **two things together**:

1. Disable global CORS for that path; or
2. Set `Access-Control-Allow-Origin: *` for chat responses via a small middleware.

Simplest is option 2:

```ts
// src/common/middleware/public-cors.middleware.ts
import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

@Injectable()
export class PublicCorsMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  }
}
```

Apply in `ChatModule.configure(consumer)`.

## Helmet

`helmet()` (no options) ships sane defaults:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Strict-Transport-Security` (prod)
- `Referrer-Policy: no-referrer`
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`

For our static `widget.js` served by Next.js we relaxed CORS in `next.config.mjs` (step 4) — that's a separate concern from the API.

### Helmet on Swagger

Swagger UI loads inline scripts. Disable CSP only in dev where Swagger is enabled:

```ts
if (env.NODE_ENV === "production") {
  app.use(helmet());
} else {
  app.use(helmet({ contentSecurityPolicy: false }));
}
```

## Throttling

We registered a **global** `ThrottlerGuard` in `app.module.ts` (step 14): 100 req/min per IP.

### Stricter limits per route

Use `@Throttle()` to override on hot endpoints. We don't need it on auth — Better Auth handles signin/signup limits — but it's useful elsewhere:

```ts
import { Throttle } from "@nestjs/throttler";

@Post("verify")
@Throttle({ default: { ttl: 60_000, limit: 5 } })
async verifyInstall(...) { ... }
```

### Throttling the public chat endpoint

Per-IP is not enough — a bad actor could spam from many IPs. We throttle **per widget publicKey**:

```ts
// src/common/guards/widget-throttle.guard.ts
import { ThrottlerGuard } from "@nestjs/throttler";

@Injectable()
export class WidgetThrottleGuard extends ThrottlerGuard {
  protected async getTracker(req: Request): Promise<string> {
    const key = req.body?.widgetPublicKey ?? req.params?.publicKey ?? req.ip;
    return `widget:${key}`;
  }
}
```

Apply with `@UseGuards(WidgetThrottleGuard)` on chat endpoints. Limit: 60 messages/minute per widget for MVP. Stored in memory by default — for multi-instance scale we'll move to Redis (post-MVP).

## Widget origin guard

```ts
// src/common/guards/widget-origin.guard.ts
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { OriginNotAllowedError } from "../errors/domain.errors";

@Injectable()
export class WidgetOriginGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const publicKey = req.body?.widgetPublicKey ?? req.params?.publicKey;
    if (!publicKey) return false;

    const widget = await this.prisma.widget.findUnique({
      where: { publicKey },
      select: { id: true, isActive: true, allowedOrigins: true, companyId: true, systemPrompt: true, model: true, temperature: true, maxTokens: true, botName: true, welcomeMessage: true, brandColor: true, position: true, placeholder: true, botAvatarUrl: true, company: { select: { name: true } } },
    });
    if (!widget || !widget.isActive) return false;

    // Empty allowedOrigins = allow any (MVP onboarding ease)
    if (widget.allowedOrigins.length > 0) {
      const originHeader = req.headers.origin as string | undefined;
      const refererHeader = req.headers.referer as string | undefined;
      const host = this.hostFrom(originHeader) ?? this.hostFrom(refererHeader);
      if (!host || !widget.allowedOrigins.includes(host)) {
        throw new OriginNotAllowedError();
      }
    }

    req.widget = widget; // attach for controller use
    return true;
  }

  private hostFrom(url?: string) {
    if (!url) return null;
    try { return new URL(url).hostname; } catch { return null; }
  }
}
```

## Session cookie (owned by Better Auth)

Better Auth sets the session cookie. NestJS only reads it. Configuration lives in `apps/web/src/lib/auth.ts` ([08 – Authentication](./08-frontend-authentication.md)). The default settings are:

| Setting | Value |
|---|---|
| Cookie name | `better-auth.session_token` (`__Secure-better-auth.session_token` in prod) |
| `HttpOnly` | `true` |
| `Secure` | `true` (prod) |
| `SameSite` | `Lax` |
| Lifetime | 7 days (refreshes daily on use) |

## Password hashing

Better Auth handles password hashing internally (scrypt). We never touch passwords in our code.

## Session revocation

To force-log out a user, delete their row(s) from the `session` table. Better Auth also exposes `auth.api.revokeSession` in the Next.js app.

## Acceptance criteria

- [ ] `helmet` headers present in responses
- [ ] CORS rejects unknown origins on dashboard endpoints
- [ ] `/v1/chat/*` accepts any origin (open CORS middleware)
- [ ] Calling chat with a publicKey whose `allowedOrigins` doesn't include the `Origin` returns 403
- [ ] Better Auth session cookie is sent with dashboard requests (browser does this automatically when `withCredentials: true` is set)
- [ ] NestJS accepts the cookie name `better-auth.session_token` (dev) or `__Secure-better-auth.session_token` (prod)

## Next

→ [22 – Auth Module](./22-backend-auth-module.md)
