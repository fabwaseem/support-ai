# 30 – API Endpoints Reference

Full reference of every HTTP endpoint exposed by the NestJS backend in the MVP. All routes are prefixed with `/v1`.

## Conventions

- All responses are JSON.
- Authentication: send the **Better Auth session cookie** (the browser does this automatically when the dashboard uses `withCredentials: true`). NestJS reads `better-auth.session_token` (or `__Secure-…` in prod) on every request and looks it up in the `session` table.
- Error shape: see [19 – Error Handling](./19-backend-error-handling.md).

## Auth (handled by Next.js / Better Auth — not NestJS)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/sign-up/email` | Email signup |
| POST | `/api/auth/sign-in/email` | Email login |
| POST | `/api/auth/sign-in/social` | Google login |
| GET | `/api/auth/callback/google` | Google OAuth callback |
| POST | `/api/auth/sign-out` | Sign out |
| GET | `/api/auth/get-session` | Read current session |
| POST | `/api/auth/change-password` | Change password |
| POST | `/api/auth/update-user` | Update name/email |

These endpoints live on **Next.js** at `http://localhost:3000/api/auth/*`. NestJS does **not** expose authentication endpoints.

## Users

### GET `/v1/users/me`
Returns the currently authenticated user:
```json
{ "id": "...", "email": "...", "name": "...", "image": null, "createdAt": "..." }
```

### PATCH `/v1/users/me`
Body (all optional):
```json
{ "name": "New Name", "image": "https://..." }
```
Password and email updates go through Better Auth (`/api/auth/change-password`, `/api/auth/update-user`).

## Companies

### GET `/v1/companies`
List user's companies. Response 200:
```json
[ { "id": "...", "name": "...", "slug": "...", "websiteUrl": null, "logoUrl": null, "createdAt": "...", "updatedAt": "..." } ]
```

### POST `/v1/companies`
Body:
```json
{ "name": "Acme", "websiteUrl": "https://acme.com", "logoUrl": null }
```

### GET `/v1/companies/:id`
Returns the company plus `_count.widgets`.

### PATCH `/v1/companies/:id`
Partial update.

### DELETE `/v1/companies/:id`
Cascades widgets + conversations + messages.

## Widgets

### GET `/v1/companies/:companyId/widgets`
List widgets in a company.

### POST `/v1/companies/:companyId/widgets`
Body:
```json
{
  "name": "Main bubble",
  "welcomeMessage": "Hi 👋",
  "brandColor": "#0F172A",
  "position": "bottom-right",
  "model": "gpt-4o-mini",
  "systemPrompt": "You are a helpful support assistant for {{COMPANY_NAME}}..."
}
```

Response includes `publicKey` (used in the embed snippet).

### GET `/v1/widgets/:id`
Get one widget.

### PATCH `/v1/widgets/:id`
Update any subset of widget fields (see [25 – Widgets Module](./25-backend-widgets-module.md) for the full DTO).

### DELETE `/v1/widgets/:id`
Cascades conversations + messages.

### POST `/v1/widgets/:id/verify`
Body:
```json
{ "url": "https://customer-site.com" }
```
Response 200:
```json
{ "installed": true, "finalUrl": "...", "statusCode": 200 }
```

## Conversations (dashboard-side)

### GET `/v1/widgets/:widgetId/conversations`
Query: `?limit=20&offset=0`. Response:
```json
{
  "items": [
    {
      "id": "...", "sessionId": "...", "origin": "example.com",
      "messageCount": 5,
      "lastMessage": { "role": "assistant", "content": "...", "createdAt": "..." },
      "createdAt": "...", "updatedAt": "..."
    }
  ],
  "total": 137, "limit": 20, "offset": 0
}
```

### GET `/v1/conversations/:id`
Returns conversation + full messages array.

### DELETE `/v1/conversations/:id`
Cascade-deletes messages.

## Chat (PUBLIC, used by the embedded widget)

> No JWT. CORS open. Throttled per `publicKey`. Origin checked against the widget's `allowedOrigins`.

### GET `/v1/chat/widget/:publicKey`
Returns appearance config (no system prompt!) for the widget UI.

```json
{
  "publicKey": "abc...",
  "brandColor": "#0F172A",
  "position": "bottom-right",
  "welcomeMessage": "Hi 👋",
  "placeholder": "Type your message...",
  "botName": "Assistant",
  "botAvatarUrl": null,
  "companyName": "Acme"
}
```

### POST `/v1/chat/message`
Body:
```json
{
  "widgetPublicKey": "abc...",
  "sessionId": "f8d6...",
  "message": "When does your store open?",
  "pageUrl": "https://example.com/contact"
}
```

Response 200:
```json
{
  "conversationId": "...",
  "messageId": "...",
  "role": "assistant",
  "content": "We're open 9am–6pm Mon–Sat.",
  "createdAt": "..."
}
```

### GET `/v1/chat/session/:publicKey/:sessionId`
Returns previous messages for an ongoing browser session.

```json
{
  "sessionId": "f8d6...",
  "messages": [
    { "id": "...", "role": "user",      "content": "Hi", "createdAt": "..." },
    { "id": "...", "role": "assistant", "content": "Hello! How can I help?", "createdAt": "..." }
  ]
}
```

## Health

### GET `/v1/health` (public)
```json
{ "ok": true, "ts": 1700000000000 }
```

## Error codes catalog

| Code | HTTP | When |
|---|---|---|
| `VALIDATION_FAILED` | 400 | DTO rejected |
| `BAD_REQUEST` | 400 | Generic 400 |
| `UNAUTHORIZED` | 401 | Missing session cookie |
| `INVALID_SESSION` | 401 | Session expired or revoked |
| `FORBIDDEN` | 403 | Generic 403 |
| `ORIGIN_NOT_ALLOWED` | 403 | Widget origin check failed |
| `WIDGET_INACTIVE` | 403 | Widget toggled off |
| `RESOURCE_NOT_FOUND` | 404 | Generic 404 |
| `COMPANY_NOT_FOUND` | 404 | – |
| `WIDGET_NOT_FOUND` | 404 | – |
| `CONVERSATION_NOT_FOUND` | 404 | – |
| `UNIQUE_CONSTRAINT` | 409 | Prisma P2002 |
| `RATE_LIMIT_EXCEEDED` | 429 | Throttled |
| `INTERNAL_ERROR` | 500 | Unknown |
| `DATABASE_ERROR` | 500 | Prisma unknown |
| `AI_SERVICE_BUSY` | 503 | OpenAI 429 |
| `AI_SERVICE_UNAVAILABLE` | 503 | OpenAI 5xx |
| `AI_TIMEOUT` | 504 | OpenAI timeout |

## Swagger

When `NODE_ENV !== "production"`, Swagger UI is at:

```
http://localhost:4000/docs
```

This document is auto-generated from `@ApiProperty()` decorators on DTOs. Keep DTOs annotated to keep Swagger useful.

## Next

→ [31 – Local Development](./31-local-development.md)
