# 14 – Backend: NestJS Setup

## Goal

Bootstrap a production-grade NestJS 11 app inside `apps/api/` using the **NestJS CLI**. By the end of this step you have a Hello World at `http://localhost:4000/v1/health` with proper logging, helmet, validation, Swagger, and a global session guard ready to plug into Better Auth's tables.

> Every command in this doc uses the CLI. Don't hand-edit `package.json`.

## Step 1 – Scaffold via CLI

From the **repo root**:

```bash
pnpm dlx @nestjs/cli@latest new apps/api \
  --strict \
  --skip-git \
  --package-manager pnpm
```

The CLI may create a local lockfile. Remove it and re-install from root:

```bash
rm apps/api/pnpm-lock.yaml 2>/dev/null || del apps\api\pnpm-lock.yaml
pnpm install
```

## Step 2 – Install runtime dependencies via CLI

```bash
pnpm --filter api add \
  @nestjs/config @nestjs/throttler @nestjs/swagger \
  class-validator class-transformer \
  helmet cookie-parser \
  nestjs-pino pino pino-http pino-pretty \
  openai nanoid zod
```

Dev dependencies:

```bash
pnpm --filter api add -D \
  @types/cookie-parser tsx
```

(Prisma + driver adapter come in step 16.)

## Step 3 – Update `apps/api/package.json` scripts

```json
{
  "name": "api",
  "private": true,
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main.js",
    "lint": "eslint \"{src,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio",
    "typecheck": "tsc --noEmit"
  }
}
```

## Step 4 – Generate modules via CLI

Don't create folders by hand. Use `nest g`:

```bash
# Per feature module (run from apps/api/)
pnpm --filter api exec nest g module modules/auth --no-spec
pnpm --filter api exec nest g service modules/auth --no-spec

pnpm --filter api exec nest g module modules/users
pnpm --filter api exec nest g controller modules/users --no-spec
pnpm --filter api exec nest g service modules/users --no-spec

pnpm --filter api exec nest g module modules/companies
pnpm --filter api exec nest g controller modules/companies --no-spec
pnpm --filter api exec nest g service modules/companies --no-spec

pnpm --filter api exec nest g module modules/widgets
pnpm --filter api exec nest g controller modules/widgets --no-spec
pnpm --filter api exec nest g service modules/widgets --no-spec

pnpm --filter api exec nest g module modules/openai
pnpm --filter api exec nest g service modules/openai --no-spec

pnpm --filter api exec nest g module modules/chat
pnpm --filter api exec nest g controller modules/chat --no-spec
pnpm --filter api exec nest g service modules/chat --no-spec

pnpm --filter api exec nest g module modules/conversations
pnpm --filter api exec nest g controller modules/conversations --no-spec
pnpm --filter api exec nest g service modules/conversations --no-spec

pnpm --filter api exec nest g module health
pnpm --filter api exec nest g controller health --no-spec

pnpm --filter api exec nest g module prisma
pnpm --filter api exec nest g service prisma --no-spec
```

Each command creates the file + auto-registers the module in `app.module.ts`. We then fill in their content per step (16–28).

## Step 5 – `apps/api/tsconfig.json`

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2022",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "strict": true,
    "paths": {
      "src/*": ["src/*"]
    }
  }
}
```

## Step 6 – `apps/api/src/main.ts`

```ts
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { Logger } from "nestjs-pino";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  app.use(helmet({ contentSecurityPolicy: process.env.NODE_ENV === "production" }));
  app.use(cookieParser());

  app.enableCors({
    origin: (process.env.WEB_ORIGIN ?? "http://localhost:3000").split(","),
    credentials: true, // required so Better Auth cookie is sent cross-origin
  });

  app.setGlobalPrefix("v1");
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  if (process.env.NODE_ENV !== "production") {
    const config = new DocumentBuilder()
      .setTitle("Support AI API")
      .setVersion("1.0")
      .addCookieAuth("better-auth.session_token")
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("docs", app, document);
  }

  await app.listen(Number(process.env.PORT ?? 4000));
}
bootstrap();
```

## Step 7 – `apps/api/src/app.module.ts`

```ts
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { LoggerModule } from "nestjs-pino";

import { configuration } from "./config/configuration";
import { validateEnv } from "./config/env.validation";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthModule } from "./health/health.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { CompaniesModule } from "./modules/companies/companies.module";
import { WidgetsModule } from "./modules/widgets/widgets.module";
import { OpenAIModule } from "./modules/openai/openai.module";
import { ChatModule } from "./modules/chat/chat.module";
import { ConversationsModule } from "./modules/conversations/conversations.module";
import { SessionGuard } from "./common/guards/session.guard";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnv,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: process.env.NODE_ENV !== "production"
          ? { target: "pino-pretty", options: { singleLine: true } }
          : undefined,
        level: process.env.LOG_LEVEL ?? "info",
        autoLogging: { ignore: (req) => req.url === "/v1/health" },
        redact: ["req.headers.authorization", "req.headers.cookie"],
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    HealthModule,
    UsersModule,
    CompaniesModule,
    WidgetsModule,
    OpenAIModule,
    ChatModule,
    ConversationsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
})
export class AppModule {}
```

## Step 8 – Health module (smoke test)

```ts
// src/health/health.controller.ts
import { Controller, Get } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";

@Controller("health")
export class HealthController {
  @Public()
  @Get()
  check() {
    return { ok: true, ts: Date.now() };
  }
}
```

## Step 9 – Run

```bash
pnpm --filter api dev
```

Visit:
- `http://localhost:4000/v1/health` → `{ ok: true, ts: ... }`
- `http://localhost:4000/docs` → Swagger UI

## Acceptance criteria

- [ ] All modules generated via `nest g` (visible in `app.module.ts`)
- [ ] `pnpm --filter api dev` boots without errors
- [ ] `/v1/health` returns JSON
- [ ] `/docs` shows Swagger
- [ ] CORS allows `http://localhost:3000` with `credentials: true`
- [ ] Pino logs are pretty in dev, JSON in prod
- [ ] `SessionGuard` is registered globally (so we can mark routes `@Public()`)

## Next

→ [15 – Backend Folder Structure](./15-backend-folder-structure.md)
