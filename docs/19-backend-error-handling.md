# 19 – Backend: Error Handling

## Goal

- Every error returned by the API has the **same JSON shape**
- Domain errors (`NotFoundException`, `ConflictException`, etc.) are not swallowed
- Prisma errors are mapped to user-friendly HTTP responses
- Unknown errors are logged with stack and returned as 500 with a `requestId`

## Standard error response shape

```json
{
  "statusCode": 404,
  "code": "RESOURCE_NOT_FOUND",
  "message": "Company not found",
  "details": null,
  "requestId": "a1b2c3",
  "timestamp": "2026-05-20T07:11:30.123Z",
  "path": "/v1/companies/abc"
}
```

- `statusCode` – HTTP status
- `code` – stable machine code (uppercased snake or kebab); used by the frontend to localize / branch logic
- `message` – human readable, safe to display
- `details` – optional structured detail (e.g. validation errors)
- `requestId` – matches `x-request-id` header (for support escalations)
- `timestamp`, `path` – debugging aids

## Global exception filter

`apps/api/src/common/filters/all-exceptions.filter.ts`:

```ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Request, Response } from "express";

type ErrorBody = {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
  timestamp: string;
  path: string;
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("AllExceptionsFilter");

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { id?: string }>();

    const body = this.toBody(exception, req);

    if (body.statusCode >= 500) {
      this.logger.error({
        err: exception,
        requestId: body.requestId,
        path: body.path,
      }, body.message);
    }

    res.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown, req: Request & { id?: string }): ErrorBody {
    const base = {
      requestId: req.id,
      timestamp: new Date().toISOString(),
      path: req.url,
    };

    // 1) Nest HTTP exceptions
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();

      if (typeof response === "object" && response !== null) {
        const r = response as Record<string, unknown>;
        return {
          statusCode: status,
          code: (r.code as string) ?? this.codeFromStatus(status),
          message: Array.isArray(r.message) ? r.message.join(", ") : (r.message as string) ?? exception.message,
          details: r.details ?? (Array.isArray(r.message) ? r.message : undefined),
          ...base,
        };
      }
      return {
        statusCode: status,
        code: this.codeFromStatus(status),
        message: exception.message,
        ...base,
      };
    }

    // 2) Prisma known errors
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.prismaToBody(exception, base);
    }

    // 3) Validation error from class-validator (already wrapped by Nest, but just in case)
    // 4) Unknown / bug
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
      ...base,
    };
  }

  private prismaToBody(e: Prisma.PrismaClientKnownRequestError, base: Partial<ErrorBody>) {
    switch (e.code) {
      case "P2002": // Unique constraint
        return {
          statusCode: 409,
          code: "UNIQUE_CONSTRAINT",
          message: "A record with these values already exists.",
          details: { target: e.meta?.target },
          ...base,
        } as ErrorBody;
      case "P2025": // Not found
        return {
          statusCode: 404,
          code: "RESOURCE_NOT_FOUND",
          message: "Resource not found.",
          ...base,
        } as ErrorBody;
      case "P2003": // FK violation
        return {
          statusCode: 400,
          code: "FOREIGN_KEY_VIOLATION",
          message: "Related resource is missing.",
          ...base,
        } as ErrorBody;
      default:
        return {
          statusCode: 500,
          code: "DATABASE_ERROR",
          message: "Database operation failed.",
          details: { prismaCode: e.code },
          ...base,
        } as ErrorBody;
    }
  }

  private codeFromStatus(status: number): string {
    switch (status) {
      case 400: return "BAD_REQUEST";
      case 401: return "UNAUTHORIZED";
      case 403: return "FORBIDDEN";
      case 404: return "RESOURCE_NOT_FOUND";
      case 409: return "CONFLICT";
      case 422: return "UNPROCESSABLE_ENTITY";
      case 429: return "RATE_LIMIT_EXCEEDED";
      default:  return status >= 500 ? "INTERNAL_ERROR" : "ERROR";
    }
  }
}
```

Register it globally in `main.ts` (already shown in step 14): `app.useGlobalFilters(new AllExceptionsFilter());`.

## Throwing the right exception

Use Nest's built-in exception classes — they integrate cleanly with the filter:

```ts
// services/companies.service.ts
const company = await this.prisma.company.findFirst({ where: { id, ownerId } });
if (!company) {
  throw new NotFoundException({ code: "COMPANY_NOT_FOUND", message: "Company not found" });
}
```

You can pass an object instead of a string to set `code` explicitly. The filter handles both.

### Common pattern: domain-specific error classes

```ts
// src/common/errors/domain.errors.ts
import { HttpException, HttpStatus } from "@nestjs/common";

export class InvalidSessionError extends HttpException {
  constructor() {
    super({ code: "INVALID_SESSION", message: "Session is invalid or expired" }, HttpStatus.UNAUTHORIZED);
  }
}

export class WidgetInactiveError extends HttpException {
  constructor() {
    super({ code: "WIDGET_INACTIVE", message: "This widget is not active" }, HttpStatus.FORBIDDEN);
  }
}

export class OriginNotAllowedError extends HttpException {
  constructor() {
    super({ code: "ORIGIN_NOT_ALLOWED", message: "Origin not allowed for this widget" }, HttpStatus.FORBIDDEN);
  }
}
```

Auth-specific errors (`EMAIL_IN_USE`, `INVALID_CREDENTIALS`) are emitted by Better Auth in Next.js, not by NestJS.

This lets services throw clean, named errors and keeps the filter free of business knowledge.

## Validation errors

When `class-validator` rejects a DTO, Nest sends `400` with `message: string[]`. The filter normalizes this:

```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": "email must be an email, password must be longer than 8 characters",
  "details": ["email must be an email", "password must be longer than 8 characters"],
  "requestId": "...",
  ...
}
```

If you want a cleaner shape, set in `ValidationPipe`:

```ts
new ValidationPipe({
  exceptionFactory: (errors) => new BadRequestException({
    code: "VALIDATION_FAILED",
    message: "Invalid input",
    details: errors.map((e) => ({
      field: e.property,
      constraints: Object.values(e.constraints ?? {}),
    })),
  }),
});
```

## OpenAI errors

We map them in the `OpenAIService` (see step 26):

| OpenAI status | Our status | Code |
|---|---|---|
| 401 | 500 | `OPENAI_AUTH_FAILED` (we're misconfigured) |
| 429 | 503 | `AI_SERVICE_BUSY` (suggest retry) |
| 5xx | 503 | `AI_SERVICE_UNAVAILABLE` |
| Timeout | 504 | `AI_TIMEOUT` |

Always log the original error (level: warn or error) before re-throwing the friendly one.

## Frontend handling

The dashboard's axios interceptor inspects `code` for known cases:

```ts
api.interceptors.response.use(undefined, (err) => {
  const code = err.response?.data?.code;
  if (code === "INVALID_SESSION") {
    // session expired — redirect to /login
    window.location.href = "/login";
  }
  if (code === "WIDGET_INACTIVE") toast.error("This widget is inactive.");
  if (code === "ORIGIN_NOT_ALLOWED") toast.error("This widget is not allowed on this origin.");
  // ... etc
  throw err;
});
```

## Acceptance criteria

- [ ] All 4xx/5xx responses follow the standard shape
- [ ] 500s log the stack trace; 4xx do not (avoid noise)
- [ ] Prisma `P2002` returns 409 with `UNIQUE_CONSTRAINT`
- [ ] Throwing `NotFoundException({ code, message })` produces the expected JSON
- [ ] Validation failures return a `details` array

## Next

→ [20 – Validation](./20-backend-validation.md)
