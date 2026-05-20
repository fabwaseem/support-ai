# 18 – Backend: Logging

## Goal

- Structured JSON logs in production (Pino)
- Pretty colored logs in development
- One request ID per HTTP request, threaded through every log line
- Automatic redaction of secrets (auth headers, cookies)
- Lightweight (Pino is ~5× faster than Winston for high-throughput APIs)

## Stack

- `nestjs-pino` – Nest integration
- `pino-http` – auto request/response logging
- `pino-pretty` – dev-only pretty printer

These were installed in step 14.

## Configuration

We already wired this in `app.module.ts` (step 14). Here it is in full:

```ts
LoggerModule.forRoot({
  pinoHttp: {
    transport: process.env.NODE_ENV !== "production"
      ? { target: "pino-pretty", options: { singleLine: true, colorize: true, translateTime: "SYS:HH:MM:ss.l" } }
      : undefined,
    level: process.env.LOG_LEVEL ?? "info",
    autoLogging: { ignore: (req) => req.url === "/v1/health" },
    customProps: () => ({ context: "HTTP" }),
    serializers: {
      req: (req) => ({
        method: req.method,
        url: req.url,
        // Don't log query string secrets
      }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers["set-cookie"]',
        '*.password',
        '*.passwordHash',
      ],
      remove: true,
    },
    genReqId: (req, res) => {
      const id = (req.headers["x-request-id"] as string) || crypto.randomUUID();
      res.setHeader("x-request-id", id);
      return id;
    },
  },
}),
```

## Use it everywhere

Replace Nest's default `Logger` with the Pino logger:

```ts
// any service
import { Logger } from "nestjs-pino";

@Injectable()
export class CompaniesService {
  constructor(private readonly logger: Logger) {}

  async create(...) {
    this.logger.log({ ownerId: userId, name }, "Creating company");
  }
}
```

> Note: `nestjs-pino` exports a different `Logger` than `@nestjs/common`. Import from `nestjs-pino`.

## Log levels

| Level | When |
|---|---|
| `fatal` | Process is dying, e.g. DB unreachable on boot |
| `error` | Unhandled errors, OpenAI failures, 5xx |
| `warn` | Recoverable errors, deprecated endpoints, rate limit hits |
| `info` | Lifecycle events: app started, user signed up |
| `debug` | Detail useful in dev (DB query timings, OpenAI prompts) |
| `trace` | Verbose, off by default |

Set per environment:
- dev: `debug`
- staging: `info`
- production: `info` (bump to `debug` per-request via header in emergencies)

## Per-request log context

`pino-http` adds `req.id` automatically. Inside any handler, the Pino logger you inject from `nestjs-pino` is **request-scoped**, so every line shares `reqId` & `req.url`. Sample log line in prod:

```json
{"level":30,"time":1700000000000,"reqId":"a1b2c3","context":"HTTP","req":{"method":"POST","url":"/v1/auth/login"},"res":{"statusCode":200},"responseTime":12,"msg":"request completed"}
```

In dev:

```
[12:01:14.512] INFO (HTTP) POST /v1/auth/login 200 - 12ms [reqId=a1b2c3]
```

## Sensitive data redaction

Already covered by Pino's `redact`. Additionally, **never** log:
- Raw passwords (even on signup)
- Full JWT tokens (log only the last 6 chars if you really need to)
- OpenAI API key
- Full message content from end-customers (PII risk) — log token counts instead

If a third-party SDK accidentally returns secrets in errors, mask them in your filter (see step 19).

## OpenAI request logging

When calling OpenAI, log:
- The widget ID
- Model used
- Token in/out
- Latency

But **not** the prompt or completion in production (size + PII). In dev, log them at `debug` level.

## Shipping logs (post-MVP)

For production, pipe stdout to:
- **Logtail / Better Stack** (cheap, JSON-friendly)
- **Datadog** (`datadog-agent`)
- **Loki** (self-hosted via Grafana)

All work because Pino outputs newline-delimited JSON to stdout.

## Acceptance criteria

- [ ] Hitting `/v1/health` does NOT log (autoLogging ignore)
- [ ] Logs are pretty in dev, JSON in production
- [ ] Every log line has `reqId` matching the `x-request-id` response header
- [ ] `Authorization` and `Cookie` headers are absent from logs
- [ ] Setting `LOG_LEVEL=debug` shows additional detail

## Next

→ [19 – Error Handling](./19-backend-error-handling.md)
