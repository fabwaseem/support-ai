import type { EnvSchema } from './env.validation';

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
    auth: {
      secret: env.BETTER_AUTH_SECRET,
      url:
        env.BETTER_AUTH_URL ??
        env.WEB_ORIGIN.split(',')[0]?.trim() ??
        'http://localhost:3000',
      webOrigins: env.WEB_ORIGIN.split(',')
        .map((o) => o.trim())
        .filter(Boolean),
      googleClientId: env.GOOGLE_CLIENT_ID,
      googleClientSecret: env.GOOGLE_CLIENT_SECRET,
    },
    openai: {
      apiKey: env.OPENAI_API_KEY,
      defaultModel: env.OPENAI_DEFAULT_MODEL,
    },
    log: {
      level: env.LOG_LEVEL,
    },
    s3: {
      enabled: Boolean(
        env.S3_BUCKET &&
          env.S3_REGION &&
          env.S3_ACCESS_KEY_ID &&
          env.S3_SECRET_ACCESS_KEY,
      ),
      bucket: env.S3_BUCKET ?? '',
      region: env.S3_REGION ?? 'us-east-1',
      accessKeyId: env.S3_ACCESS_KEY_ID ?? '',
      secretAccessKey: env.S3_SECRET_ACCESS_KEY ?? '',
      endpoint: env.S3_ENDPOINT,
      publicUrl: env.S3_PUBLIC_URL,
      forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
    },
  } as const;
};

export type AppConfig = ReturnType<typeof configuration>;
