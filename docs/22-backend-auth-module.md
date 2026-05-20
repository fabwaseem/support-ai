# 22 – Backend: Auth Module (Better Auth session validation)

## What this module does (and doesn't)

**Better Auth lives in the Next.js app**, not NestJS. It owns:
- Sign-up / sign-in (email + Google OAuth)
- Issuing the session cookie
- Password reset, email verification (later)

**NestJS's only job** is to **validate that cookie on every request** and attach the resulting user to `req.user`. It does this by reading the `session` table (shared Postgres DB) via Prisma.

So this "auth module" exposes **no endpoints**. It provides a guard, a decorator, and a session service.

## Files

```
modules/auth/
├── auth.module.ts
├── auth.service.ts                 # session-lookup service
└── strategies/
    └── (none — no Passport needed)

common/
├── guards/
│   └── session.guard.ts            # registered globally; uses AuthService
└── decorators/
    ├── public.decorator.ts         # @Public() — skip session check
    └── current-user.decorator.ts   # @CurrentUser() → req.user
```

## How the session cookie reaches NestJS

- Better Auth sets a cookie named `better-auth.session_token` on `localhost:3000`.
- The dashboard's axios instance uses `withCredentials: true`, so the browser sends the cookie when calling `localhost:4000`.
- NestJS has CORS configured with `credentials: true` and `origin: WEB_ORIGIN`.
- NestJS's `cookie-parser` middleware exposes `req.cookies["better-auth.session_token"]`.

That cookie value is the `token` column of the `session` row.

> **Cookie name in production**: Better Auth uses `__Secure-better-auth.session_token` when `secure: true`. The guard checks for both names.

## auth.service.ts

```ts
import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string;
  image: string | null;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getUserFromSessionToken(token: string): Promise<AuthenticatedUser | null> {
    if (!token) return null;

    const session = await this.prisma.session.findUnique({
      where: { token },
      select: {
        expiresAt: true,
        user: {
          select: { id: true, email: true, name: true, image: true },
        },
      },
    });

    if (!session) return null;
    if (session.expiresAt < new Date()) return null;

    return session.user;
  }
}
```

## SessionGuard (registered globally)

`src/common/guards/session.guard.ts`:

```ts
import {
  CanActivate, ExecutionContext, Injectable, UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { AuthService } from "../../modules/auth/auth.service";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";

const COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(req);
    if (!token) throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "No session cookie" });

    const user = await this.auth.getUserFromSessionToken(token);
    if (!user) throw new UnauthorizedException({ code: "INVALID_SESSION", message: "Session is invalid or expired" });

    (req as Request & { user?: typeof user }).user = user;
    return true;
  }

  private extractToken(req: Request): string | null {
    // 1) cookie (preferred, used by dashboard)
    for (const name of COOKIE_NAMES) {
      const v = req.cookies?.[name];
      if (v) return v;
    }
    // 2) Authorization: Bearer <token>  (useful for CLI / mobile clients later)
    const header = req.headers.authorization;
    if (header?.startsWith("Bearer ")) return header.slice(7);
    return null;
  }
}
```

## Decorators

`src/common/decorators/public.decorator.ts`:

```ts
import { SetMetadata } from "@nestjs/common";
export const IS_PUBLIC_KEY = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

`src/common/decorators/current-user.decorator.ts`:

```ts
import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { AuthenticatedUser } from "../../modules/auth/auth.service";

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => {
    return ctx.switchToHttp().getRequest().user as AuthenticatedUser;
  },
);
```

## auth.module.ts

```ts
import { Global, Module } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Global()
@Module({
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
```

Mark `@Global()` so the guard can inject `AuthService` without importing the module everywhere.

## Wire the guard into `AppModule`

```ts
import { APP_GUARD } from "@nestjs/core";
import { SessionGuard } from "./common/guards/session.guard";

@Module({
  imports: [
    /* ConfigModule, ThrottlerModule, PrismaModule, AuthModule, ... */
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SessionGuard }, // ← runs after throttler
  ],
})
export class AppModule {}
```

## Mark public endpoints

Endpoints that don't need a session opt out with `@Public()`:

```ts
// health.controller.ts
@Public() @Get() check() { return { ok: true }; }

// chat.controller.ts (the widget API)
@Public() @Post("message") sendMessage(...) { ... }
```

## Using the user in a controller

```ts
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@Get()
list(@CurrentUser() user: { id: string }) {
  return this.companies.list(user.id);
}
```

## Sign-out from NestJS?

NestJS doesn't sign users out. The dashboard calls Better Auth's own `signOut()` (which hits `/api/auth/sign-out` in Next.js). That endpoint deletes the `session` row and clears the cookie. The next NestJS request will fail the guard and return 401.

## Why no JWTs anymore?

- Better Auth already gives us secure, opaque session tokens with rotation, expiry, and revocation.
- DB-backed sessions are **trivially revocable** (delete the row) — JWTs aren't.
- One round-trip to Postgres is fast (indexed unique lookup) and lets us add granular controls later (force logout, IP/UA pinning, etc.).
- For mobile/CLI later, Better Auth can also issue Bearer tokens; our guard already accepts them.

## Performance: caching

For high-traffic dashboards, add a 30-second in-memory cache on `getUserFromSessionToken` keyed by the token. We skip this in MVP — Postgres handles it.

## Acceptance criteria

- [ ] No signup/login endpoints exist on NestJS (those live in Next.js / Better Auth)
- [ ] Every protected endpoint receives a populated `req.user`
- [ ] Missing/invalid session cookie → 401 `INVALID_SESSION`
- [ ] `@Public()` correctly bypasses the guard
- [ ] Session expiration is respected (`expiresAt < now()` → 401)
- [ ] Calling the API from the Next.js dashboard works after Google login

## Next

→ [23 – Users Module](./23-backend-users-module.md)
