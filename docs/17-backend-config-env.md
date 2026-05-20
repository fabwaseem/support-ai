# 17 – Backend: Config & Environment

## Goal

- Load `.env` once at startup
- **Fail fast** on missing/invalid env vars
- Provide a strongly-typed `config` accessor everywhere via DI

## Step 1 – Env validation with Zod

`apps/api/src/config/env.validation.ts`:

```ts
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_URL: z.string().url(),
  WEB_ORIGIN: z.string().min(1),

  DATABASE_URL: z.string().min(1),

  OPENAI_API_KEY: z.string().startsWith("sk-"),
  OPENAI_DEFAULT_MODEL: z.string().default("gpt-4o-mini"),

  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});

// Note: there are no JWT secrets here. Authentication is owned by Better Auth
// in the Next.js app — NestJS just reads the shared `session` table via Prisma.

export type EnvSchema = z.infer<typeof schema>;

export function validateEnv(raw: Record<string, unknown>): EnvSchema {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("\n  ");
    throw new Error(`Invalid environment variables:\n  ${issues}`);
  }
  return result.data;
}
```

## Step 2 – Namespaced configuration

`apps/api/src/config/configuration.ts`:

```ts
import type { EnvSchema } from "./env.validation";

export const configuration = () => {
  const env = process.env as unknown as EnvSchema;
  return {
    app: {
      env: env.NODE_ENV,
      port: Number(env.PORT),
      url: env.APP_URL,
      webOrigin: env.WEB_ORIGIN,
    },
    db: {
      url: env.DATABASE_URL,
    },
    openai: {
      apiKey: env.OPENAI_API_KEY,
      defaultModel: env.OPENAI_DEFAULT_MODEL,
    },
    log: {
      level: env.LOG_LEVEL,
    },
  } as const;
};

export type AppConfig = ReturnType<typeof configuration>;
```

## Step 3 – Wire into AppModule

Already shown in step 14:

```ts
ConfigModule.forRoot({
  isGlobal: true,
  load: [configuration],
  validate: validateEnv,
}),
```

Now `ConfigService` can resolve typed paths:

```ts
constructor(private readonly config: ConfigService<AppConfig>) {}

const jwtSecret = this.config.get("jwt.accessSecret", { infer: true });
```

> The `{ infer: true }` flag returns `string` not `string | undefined`.

## Step 4 – Typed helper (optional but nicer)

Create a tiny typed accessor:

```ts
// src/config/app-config.service.ts
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AppConfig } from "./configuration";

@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<AppConfig, true>) {}

  get app() { return this.config.get("app", { infer: true }); }
  get db()  { return this.config.get("db",  { infer: true }); }
  get openai() { return this.config.get("openai", { infer: true }); }
  get log() { return this.config.get("log", { infer: true }); }
}
```

Provide it from a global module (or just register in `AppModule`).

## Step 5 – `.env.example`

`apps/api/.env.example` (the **real** values go in `.env`, which is gitignored):

```env
NODE_ENV=development
PORT=4000
APP_URL=http://localhost:4000
WEB_ORIGIN=http://localhost:3000

# Local PostgreSQL on Windows — default credentials on this machine
DATABASE_URL=postgresql://postgres:root@localhost:5432/supportai?schema=public

OPENAI_API_KEY=sk-...
OPENAI_DEFAULT_MODEL=gpt-4o-mini

LOG_LEVEL=debug
```

> No auth secrets here — Better Auth in Next.js owns those. NestJS only reads the shared `session` table via Prisma.

## Step 6 – Never read `process.env` outside config

Everywhere else, inject `AppConfigService` (or `ConfigService`). This makes secrets:
- testable (override in tests)
- documented (one place to see all knobs)
- safe (any rename is a TS error)

A repo-wide ESLint rule can forbid `process.env.X` outside `src/config/**`:

```js
// .eslintrc.js (excerpt)
"no-restricted-syntax": [
  "error",
  {
    selector: "MemberExpression[object.name='process'][property.name='env']",
    message: "Inject AppConfigService instead of reading process.env directly.",
  },
],
```

(Allow it in `src/config/*` via overrides.)

## Acceptance criteria

- [ ] Boot fails with a readable error if `DATABASE_URL` is missing
- [ ] Boot fails if `OPENAI_API_KEY` doesn't start with `sk-`
- [ ] `AppConfigService.db.url` returns a typed `string`
- [ ] `.env.example` exists at `apps/api/.env.example`
- [ ] No `JWT_*` variables anywhere (auth lives in Next.js)

## Next

→ [18 – Logging](./18-backend-logging.md)
