import { PrismaPg } from '@prisma/adapter-pg';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../generated/client/client';
import type { AppConfig } from './config/configuration';

export function createAuth(config: ConfigService<AppConfig, true>) {
  const db = config.get('db', { infer: true });
  const authConfig = config.get('auth', { infer: true });

  const googleConfigured =
    typeof authConfig.googleClientId === 'string' &&
    authConfig.googleClientId.length > 0 &&
    typeof authConfig.googleClientSecret === 'string' &&
    authConfig.googleClientSecret.length > 0;

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: db.url }),
  });

  return betterAuth({
    basePath: '/api/auth',
    baseURL: authConfig.url,
    secret: authConfig.secret,
    trustedOrigins: authConfig.webOrigins,
    database: prismaAdapter(prisma, { provider: 'postgresql' }),

    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
    },

    socialProviders: googleConfigured
      ? {
          google: {
            clientId: authConfig.googleClientId!,
            clientSecret: authConfig.googleClientSecret!,
          },
        }
      : undefined,

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
  });
}

export type AuthInstance = ReturnType<typeof createAuth>;
export type AuthSession = AuthInstance['$Infer']['Session'];
