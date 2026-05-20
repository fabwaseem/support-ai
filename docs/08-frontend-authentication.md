# 08 – Frontend: Authentication (Better Auth + Google)

## Goal

Use **[Better Auth](https://better-auth.com)** for all authentication. Better Auth is a framework-agnostic TS library that gives us:

- Email + password
- Social providers (Google, GitHub, …) — we enable **Google** for MVP
- Session-cookie based (HttpOnly, Secure, SameSite=Lax)
- Built-in Prisma adapter — writes `User`, `Session`, `Account`, `Verification` to the same Postgres DB our NestJS app reads
- Next.js App Router integration (`toNextJsHandler`)
- A React client (`createAuthClient`) with `useSession`, `signIn.social`, `signOut`, etc.

## Architecture

```
Browser  ──cookie──▶  Next.js (Better Auth handler at /api/auth/[...all])
                            │
                            ▼ (Prisma)
                       Postgres (shared with NestJS)
                            ▲
                            │ (Prisma)
NestJS API  ◀─cookie────────┘
(reads `session` table to authenticate every request)
```

- Better Auth owns: sign up, sign in, Google OAuth, password reset, session cookie management.
- Next.js dashboard uses `authClient` from `better-auth/react`.
- NestJS uses a custom guard that reads the Better Auth cookie and queries the `session` table via Prisma (see [22 – Auth Module](./22-backend-auth-module.md)).

## Step 1 – Install via CLI

```bash
pnpm --filter web add better-auth @better-auth/prisma-adapter
```

## Step 2 – Initialize via Better Auth CLI

```bash
pnpm --filter web dlx @better-auth/cli@latest init \
  --name "Support AI" \
  --framework Next.js \
  --package-manager pnpm
```

The CLI prompts for plugins and database. Pick:
- **Database**: PostgreSQL (we don't actually use the built-in Kysely path — the Prisma adapter overrides it, see below)
- **Plugins**: skip (we'll add later if needed)

It generates `apps/web/lib/auth.ts` and `apps/web/lib/auth-client.ts`. We adapt them next.

## Step 3 – Generate `BETTER_AUTH_SECRET`

```bash
pnpm --filter web dlx @better-auth/cli@latest secret
```

Copy the value into `apps/web/.env.local`:

```env
BETTER_AUTH_SECRET=<the-generated-secret>
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
DATABASE_URL=postgresql://postgres:root@localhost:5432/supportai?schema=public
```

(Google credentials come from Google Cloud Console — see [03 – Environment Setup](./03-environment-setup.md).)

## Step 4 – Server config (`apps/web/src/lib/auth.ts`)

Replace the CLI-generated file with our config:

```ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { PrismaClient } from "@prisma/client";
import { nextCookies } from "better-auth/next-js";

const prisma = new PrismaClient();

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL!,
  secret: process.env.BETTER_AUTH_SECRET!,
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24,      // refresh once per day
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },

  // `nextCookies` makes signIn/signUp set cookies via Next.js Server Actions automatically
  plugins: [nextCookies()],
});

// Helper type for server components
export type Session = typeof auth.$Infer.Session;
```

> The `prisma` instance here uses the **same** `DATABASE_URL` as the NestJS app. Both apps share one database; Better Auth owns the auth tables, our app code owns the business tables (`Company`, `Widget`, `Conversation`, `Message`).

## Step 5 – Client config (`apps/web/src/lib/auth-client.ts`)

```ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
```

## Step 6 – Mount the auth route handler

`apps/web/src/app/api/auth/[...all]/route.ts`:

```ts
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

This single handler powers every Better Auth endpoint:
- `POST /api/auth/sign-up/email`
- `POST /api/auth/sign-in/email`
- `POST /api/auth/sign-in/social` (Google)
- `GET  /api/auth/callback/google`
- `GET  /api/auth/get-session`
- `POST /api/auth/sign-out`
- … all documented at https://better-auth.com/docs

## Step 7 – Generate the auth tables in Postgres

Better Auth needs `User`, `Session`, `Account`, `Verification` tables. We write these into our **own** Prisma schema (so NestJS can also query them) and run Prisma migrations.

Use the CLI to generate the Prisma schema additions:

```bash
pnpm --filter web dlx @better-auth/cli@latest generate
```

It prints (or appends, if you confirm) the required Prisma models. Copy them into `apps/api/prisma/schema.prisma` (the **single source of truth** is the API's schema). Then from the API folder:

```bash
pnpm --filter api dlx prisma@latest migrate dev --name better_auth_tables
```

The full updated schema is shown in [16 – Database & Prisma](./16-backend-database-prisma.md).

## Step 8 – Auth pages

```
src/app/(auth)/
├── layout.tsx
├── login/page.tsx
└── signup/page.tsx
```

### Layout

```tsx
import Link from "next/link";
import { Bot } from "@/lib/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="flex items-center justify-center gap-2 font-semibold">
          <Bot className="size-6" />
          Support AI
        </Link>
        {children}
      </div>
    </div>
  );
}
```

### Sign-in page (`(auth)/login/page.tsx`)

```tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "@/lib/icons";
import { signIn } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/dashboard";

  const [loading, setLoading] = useState(false);

  async function loginWithGoogle() {
    await signIn.social({ provider: "google", callbackURL: next });
  }

  async function loginWithEmail(formData: FormData) {
    setLoading(true);
    const { error } = await signIn.email({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      callbackURL: next,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || "Invalid email or password");
      return;
    }
    router.push(next);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button variant="outline" className="w-full" onClick={loginWithGoogle}>
          <GoogleIcon /> Continue with Google
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Separator className="flex-1" /> OR <Separator className="flex-1" />
        </div>

        <form action={loginWithEmail} className="space-y-3">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required minLength={8} autoComplete="current-password" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Sign in
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          New here? <Link href="/signup" className="font-medium text-foreground hover:underline">Create an account</Link>
        </p>
      </CardContent>
    </Card>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mr-2 size-4" aria-hidden>
      <path fill="#EA4335" d="M12 11v3.2h7.6c-.3 2-2.3 5.9-7.6 5.9-4.6 0-8.3-3.8-8.3-8.5S7.4 3.1 12 3.1c2.6 0 4.4 1.1 5.4 2.1l3.7-3.6C18.7.7 15.7-.5 12-.5 5.3-.5-.1 4.9-.1 11.6S5.3 23.7 12 23.7c6.9 0 11.5-4.8 11.5-11.6 0-.8-.1-1.4-.2-2H12z" />
    </svg>
  );
}
```

### Sign-up page (`(auth)/signup/page.tsx`)

Same layout, but calls `signUp.email`:

```tsx
import { signUp } from "@/lib/auth-client";

async function signupWithEmail(formData: FormData) {
  setLoading(true);
  const { error } = await signUp.email({
    name: String(formData.get("name")),
    email: String(formData.get("email")),
    password: String(formData.get("password")),
    callbackURL: "/dashboard",
  });
  setLoading(false);
  if (error) {
    toast.error(error.message || "Could not sign you up");
    return;
  }
  router.push("/companies/new");
}
```

Google sign-up uses the **same** `signIn.social({ provider: "google" })` — Better Auth auto-creates the user on first sign-in.

## Step 9 – Server-side `getSession`

In Server Components / route handlers / Server Actions:

```ts
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const session = await auth.api.getSession({ headers: await headers() });

if (!session) {
  // redirect to /login
}
```

## Step 10 – Client-side `useSession`

```tsx
"use client";
import { useSession } from "@/lib/auth-client";

export function UserName() {
  const { data: session, isPending } = useSession();
  if (isPending) return null;
  return <span>{session?.user.name}</span>;
}
```

## Step 11 – Sign out

```tsx
"use client";
import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button onClick={() => signOut().then(() => router.push("/login"))}>
      Sign out
    </button>
  );
}
```

## Step 12 – Middleware (route protection)

`apps/web/src/middleware.ts`:

```ts
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function middleware(req: NextRequest) {
  const sessionCookie = getSessionCookie(req);

  const isProtected =
    req.nextUrl.pathname.startsWith("/dashboard") ||
    req.nextUrl.pathname.startsWith("/companies") ||
    req.nextUrl.pathname.startsWith("/widgets");

  if (isProtected && !sessionCookie) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/companies/:path*", "/widgets/:path*"],
};
```

> `getSessionCookie` only checks the cookie's **existence** at the edge — it doesn't validate. Real validation happens server-side via `auth.api.getSession` or via NestJS guard. This keeps the middleware fast.

## Step 13 – Calling the NestJS API from the dashboard

Because Better Auth's cookie is set on `localhost:3000` and our API runs on `localhost:4000`, we need:

- **Backend**: CORS with `credentials: true` and `WEB_ORIGIN=http://localhost:3000` (already done in [21 – Security](./21-backend-security.md))
- **Frontend axios instance** with `withCredentials: true` (already done in step 04)

The browser automatically attaches the Better Auth cookie when calling NestJS. NestJS validates it via the shared DB (see [22 – Auth Module](./22-backend-auth-module.md)).

## UX details

- After sign-up, redirect to `/companies/new` so users create their first company immediately.
- After login, redirect to `?next=` query param if present, otherwise `/dashboard`.
- Show Sonner toasts on errors (Better Auth returns an `error.message`).
- Use a password visibility toggle (`Eye` / `EyeOff` from lucide).

## Acceptance criteria

- [ ] `pnpm --filter web dlx @better-auth/cli@latest init` succeeded
- [ ] `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` set in `.env.local`
- [ ] `/login` shows Google button + email form
- [ ] Clicking "Continue with Google" opens the Google consent screen and lands on `/dashboard`
- [ ] Signing up by email creates a `User` row and a `Session` row
- [ ] `useSession()` returns the user on protected pages
- [ ] `/api/auth/sign-out` clears the cookie and redirects
- [ ] Middleware redirects unauthenticated users away from `/dashboard/*`
- [ ] Calls from the dashboard to `http://localhost:4000/v1/...` succeed (cookie sent + validated)

## Next

→ [09 – Dashboard Layout](./09-frontend-dashboard-layout.md)
