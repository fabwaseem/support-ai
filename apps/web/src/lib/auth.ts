import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required for Better Auth");
}

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is required");
}

// NOTE: we share the Postgres DB with NestJS. The auth tables (user/session/account/verification)
// are defined in apps/api/prisma/schema.prisma and migrated from the API side. Better Auth here
// uses a raw pg pool (Kysely under the hood) to read/write those same tables, so we don't need a
// second Prisma client in apps/web.
const pool = new Pool({ connectionString: databaseUrl, max: 10 });

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleConfigured =
  typeof googleClientId === "string" &&
  googleClientId.length > 0 &&
  typeof googleClientSecret === "string" &&
  googleClientSecret.length > 0;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret,
  database: pool,

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
  },

  socialProviders: googleConfigured
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
    : undefined,

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },

  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
