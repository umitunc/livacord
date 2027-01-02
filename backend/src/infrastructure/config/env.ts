import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

const DEV_LIVEKIT_KEY = 'devkey';
const DEV_LIVEKIT_SECRET = 'secret';
const DEV_JWT_SECRET = 'change_me_in_production';
const MIN_PRODUCTION_SECRET_LENGTH = 32;

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CORS_ORIGIN: z.string().min(1).default('http://localhost:5174,http://localhost:5173'),
    DATABASE_URL: z
      .string()
      .url()
      .refine(
        (value) => value.startsWith('postgresql://') || value.startsWith('postgres://'),
        'DATABASE_URL must use postgresql:// or postgres:// protocol',
      ),
    REDIS_URL: z
      .string()
      .url()
      .refine(
        (value) => value.startsWith('redis://') || value.startsWith('rediss://'),
        'REDIS_URL must use redis:// or rediss:// protocol',
      ),
    LIVEKIT_HOST: z.string().url(),
    LIVEKIT_API_KEY: z.string().min(1),
    LIVEKIT_API_SECRET: z.string().min(1),
    LIVEKIT_TOKEN_TTL_SECONDS: z.coerce.number().int().min(30).max(86400).default(600),
    AUTH_MODE: z.enum(['standalone', 'host-jwt']).default('standalone'),
    JWT_SECRET: z.string().min(1),
    HOST_JWT_PUBLIC_KEY: z.string().optional(),
    HOST_JWT_JWKS_URL: z.string().url().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') {
      return;
    }

    if (env.LIVEKIT_API_KEY === DEV_LIVEKIT_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['LIVEKIT_API_KEY'],
        message: 'Default development LIVEKIT_API_KEY is forbidden in production',
      });
    }

    if (
      env.LIVEKIT_API_SECRET === DEV_LIVEKIT_SECRET ||
      env.LIVEKIT_API_SECRET.length < MIN_PRODUCTION_SECRET_LENGTH
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['LIVEKIT_API_SECRET'],
        message: `LIVEKIT_API_SECRET must be replaced and at least ${MIN_PRODUCTION_SECRET_LENGTH} characters in production`,
      });
    }

    if (
      env.JWT_SECRET === DEV_JWT_SECRET ||
      env.JWT_SECRET.length < MIN_PRODUCTION_SECRET_LENGTH
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_SECRET'],
        message: `JWT_SECRET must be replaced and at least ${MIN_PRODUCTION_SECRET_LENGTH} characters in production`,
      });
    }
  });

export type EnvConfig = z.infer<typeof envSchema>;

export function parseEnv(rawEnv: NodeJS.ProcessEnv): EnvConfig {
  const result = envSchema.safeParse(rawEnv);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}

export function loadEnv(): EnvConfig {
  if (process.env.NODE_ENV !== 'test') {
    loadDotenv();
  }
  return parseEnv(process.env);
}

export function parseCorsOrigins(corsOrigin: string): string[] {
  return corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}
