# 16 – Backend: Database & Prisma (v7)

## Goal

Configure **Prisma v7** with a local PostgreSQL database, define the MVP schema (including Better Auth's auth tables), generate the new `prisma-client`, and apply the first migration.

> Prisma 7 introduces **breaking changes** versus v6 — read this whole doc before running anything.

## What changed in Prisma 7

| Topic | v6 | v7 |
|---|---|---|
| Generator provider | `prisma-client-js` | **`prisma-client`** |
| Generator `output` | optional (defaulted to `node_modules`) | **required** (e.g. `../generated`) |
| `engineType` | `"library"` or `"binary"` | **removed** — driver adapters only |
| `datasource.url` | inline in `schema.prisma` | **moved to `prisma.config.ts`** |
| Native query engine | bundled Rust binary | **removed** — must use a driver adapter |
| Import path | `import { PrismaClient } from "@prisma/client"` | `import { PrismaClient } from "../generated/client"` |

## Step 1 – Install via CLI

From the repo root:

```bash
pnpm --filter api add prisma@latest @prisma/client@latest \
  @prisma/adapter-pg pg \
  @prisma/config

pnpm --filter api add -D @types/pg
```

## Step 2 – Init Prisma

```bash
pnpm --filter api dlx prisma@latest init --datasource-provider postgresql
```

This creates `apps/api/prisma/schema.prisma`. We adjust it next.

## Step 3 – `prisma.config.ts` (new in v7)

Create `apps/api/prisma.config.ts`. This is **mandatory** — it replaces the inline `url = env("DATABASE_URL")` from the v6 datasource block:

```ts
// apps/api/prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "@prisma/config";

type Env = { DATABASE_URL: string };

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env<Env>("DATABASE_URL"),
  },
});
```

(Add `tsx` as a dev dep so `prisma db seed` works: `pnpm --filter api add -D tsx`.)

## Step 4 – `apps/api/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/client"
}

datasource db {
  provider = "postgresql"
  // URL is configured in prisma.config.ts (Prisma 7 change)
}

// ──────────────── Better Auth tables ────────────────
// These are written-to by Better Auth in the Next.js app and read-from
// by NestJS to validate sessions. Single source of truth lives here.

model User {
  id            String    @id
  email         String    @unique
  name          String
  image         String?
  emailVerified Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  sessions  Session[]
  accounts  Account[]

  // Business relations
  companies Company[]

  @@map("user")
}

model Session {
  id        String   @id
  userId    String
  token     String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("session")
}

model Account {
  id                    String    @id
  userId                String
  accountId             String
  providerId            String
  accessToken           String?
  refreshToken          String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  idToken               String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("account")
}

model Verification {
  id         String   @id
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@map("verification")
}

// ──────────────── Business enums ────────────────

enum WidgetPosition {
  bottom_right
  bottom_left
}

enum AIModel {
  gpt_4o_mini
  gpt_4o
  gpt_3_5_turbo
}

enum MessageRole {
  user
  assistant
  system
}

// ──────────────── Business models ────────────────

model Company {
  id         String   @id @default(cuid())
  ownerId    String
  name       String
  slug       String   @unique
  websiteUrl String?
  logoUrl    String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  owner   User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  widgets Widget[]

  @@index([ownerId])
  @@map("companies")
}

model Widget {
  id        String   @id @default(cuid())
  companyId String

  publicKey String   @unique
  name      String
  isActive  Boolean  @default(true)

  brandColor      String          @default("#0F172A")
  position        WidgetPosition  @default(bottom_right)
  welcomeMessage  String          @default("Hi 👋 How can I help you today?")
  placeholder     String          @default("Type your message...")
  botName         String          @default("Assistant")
  botAvatarUrl    String?

  systemPrompt String   @db.Text
  model        AIModel  @default(gpt_4o_mini)
  temperature  Float    @default(0.7)
  maxTokens    Int      @default(512)

  allowedOrigins String[] @default([])

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  company       Company        @relation(fields: [companyId], references: [id], onDelete: Cascade)
  conversations Conversation[]

  @@index([companyId])
  @@map("widgets")
}

model Conversation {
  id        String   @id @default(cuid())
  widgetId  String
  sessionId String
  origin    String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  widget   Widget    @relation(fields: [widgetId], references: [id], onDelete: Cascade)
  messages Message[]

  @@unique([widgetId, sessionId])
  @@index([widgetId])
  @@map("conversations")
}

model Message {
  id             String      @id @default(cuid())
  conversationId String
  role           MessageRole
  content        String      @db.Text
  tokensIn       Int?
  tokensOut      Int?
  model          String?
  createdAt      DateTime    @default(now())

  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId])
  @@map("messages")
}
```

> The Better Auth tables use Better Auth's expected snake_case table names (via `@@map`). `User.id` is a `String` (Better Auth generates IDs itself); it's the **owner** referenced by `Company.ownerId`.

## Step 5 – Generate the client (new path!)

```bash
pnpm --filter api dlx prisma@latest generate
```

This writes the client to `apps/api/generated/client/`. **Update `.gitignore`** to ignore it:

```
# apps/api/.gitignore
generated
```

(`generated` is also in the root `.gitignore` from step 03.)

## Step 6 – Run the first migration

The PostgreSQL database `supportai` already exists (created in step 03 via `CREATE DATABASE supportai;`). Run:

```bash
pnpm --filter api dlx prisma@latest migrate dev --name init
```

This creates `apps/api/prisma/migrations/<timestamp>_init/` and applies the schema to the local DB.

## Step 7 – PrismaService (v7 with driver adapter)

`apps/api/src/prisma/prisma.service.ts`:

```ts
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaClient } from "../../generated/client";
import { PrismaPg } from "@prisma/adapter-pg";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService) {
    const adapter = new PrismaPg({
      connectionString: config.getOrThrow<string>("db.url"),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log("Prisma connected (driver adapter: pg)");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

`apps/api/src/prisma/prisma.module.ts`:

```ts
import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Notes:
- The import path is **`../../generated/client`**, not `@prisma/client`.
- We pass a **`PrismaPg`** adapter to the constructor — v7 requires this.
- Pool settings live on the adapter, not the client.

## Step 8 – Useful scripts

Add to `apps/api/package.json`:

```json
{
  "scripts": {
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:migrate:deploy": "prisma migrate deploy",
    "prisma:studio": "prisma studio",
    "db:reset": "prisma migrate reset --force",
    "db:seed": "prisma db seed"
  }
}
```

> Prisma 7's CLI reads `prisma.config.ts` automatically for the connection URL — you don't pass `--schema` flags.

`prisma studio` opens a GUI at `localhost:5555` for browsing data — works the same as v6.

## Step 9 – Seed (optional)

`apps/api/prisma/seed.ts`:

```ts
import { PrismaClient } from "../generated/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // No demo user creation here — Better Auth owns user creation.
  // Seed sample companies / widgets later if helpful.
  console.log("Seed complete");
}

main().finally(() => prisma.$disconnect());
```

(Already wired in `prisma.config.ts`: `seed: "tsx prisma/seed.ts"`.)

Run with:

```bash
pnpm --filter api dlx prisma@latest db seed
```

## Multi-tenancy enforcement

Same rule as before: **every query filters by `ownerId`** (the user that owns the company). Example:

```ts
await this.prisma.company.findFirst({
  where: { id, ownerId: userId },
});
```

If the result is `null`, throw `NotFoundException` — never leak that an ID exists by returning 403.

## Common gotchas (v7)

| Symptom | Cause | Fix |
|---|---|---|
| `Cannot find module '@prisma/client'` | Using old import | Import from `../generated/client` |
| `Property 'X' does not exist on PrismaClient` | Client not regenerated | `pnpm --filter api dlx prisma generate` |
| `No adapter found` runtime error | Forgot to pass adapter | `new PrismaClient({ adapter })` |
| `DATABASE_URL missing` during migrate | env not loaded by `prisma.config.ts` | Ensure `import "dotenv/config";` is at the top of the config file |
| `Pool: too many connections` | NestJS reloading creates many `PrismaClient`s | `PrismaService` is a Nest singleton — keep it that way |

## Acceptance criteria

- [ ] `prisma.config.ts` exists with `defineConfig` and `env("DATABASE_URL")`
- [ ] `schema.prisma` uses `provider = "prisma-client"` with required `output`
- [ ] `datasource` has no `url` field
- [ ] `pnpm --filter api dlx prisma@latest migrate dev --name init` creates tables in local `supportai` DB
- [ ] `apps/api/generated/client/` exists and is gitignored
- [ ] `PrismaService` boots and logs `Prisma connected (driver adapter: pg)`
- [ ] `Session` table is created and visible in `prisma studio` (used by NestJS Better Auth guard)

## Next

→ [17 – Config & Environment](./17-backend-config-env.md)
