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
