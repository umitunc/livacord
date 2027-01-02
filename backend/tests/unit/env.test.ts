import { describe, expect, it } from 'vitest';
import { parseCorsOrigins, parseEnv } from '@infrastructure/config/env';

function createBaseEnv(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return {
    NODE_ENV: 'development',
    PORT: '4000',
    CORS_ORIGIN: 'http://localhost:5174,http://localhost:5173',
    DATABASE_URL: 'postgresql://livacord:livacord@localhost:5432/livacord',
    REDIS_URL: 'redis://localhost:6379',
    LIVEKIT_HOST: 'http://localhost:7880',
    LIVEKIT_API_KEY: 'devkey',
    LIVEKIT_API_SECRET: 'secret',
    LIVEKIT_TOKEN_TTL_SECONDS: '600',
    AUTH_MODE: 'standalone',
    JWT_SECRET: 'change_me_in_production',
    ...overrides,
  };
}

describe('parseEnv', () => {
  it('accepts valid development defaults', () => {
    const config = parseEnv(createBaseEnv());

    expect(config.NODE_ENV).toBe('development');
    expect(config.PORT).toBe(4000);
    expect(config.LIVEKIT_TOKEN_TTL_SECONDS).toBe(600);
    expect(config.AUTH_MODE).toBe('standalone');
  });

  it('rejects invalid DATABASE_URL protocol and out-of-range PORT', () => {
    expect(() =>
      parseEnv(createBaseEnv({ DATABASE_URL: 'mysql://localhost:3306/db', PORT: '99999' })),
    ).toThrow(/Invalid environment configuration/);
  });

  it('rejects invalid REDIS_URL protocol', () => {
    expect(() => parseEnv(createBaseEnv({ REDIS_URL: 'http://localhost:6379' }))).toThrow(
      /REDIS_URL/,
    );
  });

  it('rejects default devkey in production', () => {
    expect(() =>
      parseEnv(
        createBaseEnv({
          NODE_ENV: 'production',
          LIVEKIT_API_KEY: 'devkey',
          LIVEKIT_API_SECRET: 'a'.repeat(32),
          JWT_SECRET: 'b'.repeat(32),
        }),
      ),
    ).toThrow(/LIVEKIT_API_KEY/);
  });

  it('rejects default or short LIVEKIT_API_SECRET in production', () => {
    expect(() =>
      parseEnv(
        createBaseEnv({
          NODE_ENV: 'production',
          LIVEKIT_API_KEY: 'prod-key',
          LIVEKIT_API_SECRET: 'secret',
          JWT_SECRET: 'b'.repeat(32),
        }),
      ),
    ).toThrow(/LIVEKIT_API_SECRET/);

    expect(() =>
      parseEnv(
        createBaseEnv({
          NODE_ENV: 'production',
          LIVEKIT_API_KEY: 'prod-key',
          LIVEKIT_API_SECRET: 'short-secret',
          JWT_SECRET: 'b'.repeat(32),
        }),
      ),
    ).toThrow(/LIVEKIT_API_SECRET/);
  });

  it('rejects default or short JWT_SECRET in production', () => {
    expect(() =>
      parseEnv(
        createBaseEnv({
          NODE_ENV: 'production',
          LIVEKIT_API_KEY: 'prod-key',
          LIVEKIT_API_SECRET: 'a'.repeat(32),
          JWT_SECRET: 'change_me_in_production',
        }),
      ),
    ).toThrow(/JWT_SECRET/);

    expect(() =>
      parseEnv(
        createBaseEnv({
          NODE_ENV: 'production',
          LIVEKIT_API_KEY: 'prod-key',
          LIVEKIT_API_SECRET: 'a'.repeat(32),
          JWT_SECRET: 'too-short',
        }),
      ),
    ).toThrow(/JWT_SECRET/);
  });

  it('accepts strong unique secrets in production', () => {
    const config = parseEnv(
      createBaseEnv({
        NODE_ENV: 'production',
        LIVEKIT_API_KEY: 'prod-livekit-key',
        LIVEKIT_API_SECRET: 'x'.repeat(40),
        JWT_SECRET: 'y'.repeat(40),
      }),
    );

    expect(config.NODE_ENV).toBe('production');
  });
});

describe('parseCorsOrigins', () => {
  it('splits, trims, and removes empty entries', () => {
    expect(parseCorsOrigins(' http://localhost:5174, ,http://localhost:5173 ')).toEqual([
      'http://localhost:5174',
      'http://localhost:5173',
    ]);
  });
});
