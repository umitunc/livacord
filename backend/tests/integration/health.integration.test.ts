import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { parseEnv } from '@infrastructure/config/env';
import { createContainer } from '@infrastructure/di/container';
import { InMemoryRoomRepository } from '@infrastructure/repositories/InMemoryRoomRepository';
import { createApp } from '@presentation/app';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '4000',
  CORS_ORIGIN: 'http://localhost:5174',
  DATABASE_URL: 'postgresql://livacord:livacord@localhost:5432/livacord',
  REDIS_URL: 'redis://localhost:6379',
  LIVEKIT_HOST: 'http://localhost:7880',
  LIVEKIT_API_KEY: 'devkey',
  LIVEKIT_API_SECRET: 'secret',
  LIVEKIT_TOKEN_TTL_SECONDS: '600',
  AUTH_MODE: 'standalone',
  JWT_SECRET: 'integration-test-secret-with-32-plus-chars',
});

describe('GET /api/health', () => {
  const container = createContainer(testEnv, {
    roomRepository: new InMemoryRoomRepository(),
  });
  const app = createApp(container);

  it('returns 200 OK with unified success envelope without authentication', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ok');
    expect(typeof response.body.data.uptimeSeconds).toBe('number');
  });

  it('returns 404 with unified error envelope for unknown routes', async () => {
    const response = await request(app).get('/api/non-existent');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('ROUTE_NOT_FOUND');
  });
});
