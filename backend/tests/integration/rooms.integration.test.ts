import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { parseEnv } from '@infrastructure/config/env';
import { createContainer } from '@infrastructure/di/container';
import { InMemoryRoomRepository } from '@infrastructure/repositories/InMemoryRoomRepository';
import { createApp } from '@presentation/app';
import { signTestBearerToken } from '../helpers/authTestHelper';

const TEST_JWT_SECRET = 'integration-test-secret-with-32-plus-chars';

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
  JWT_SECRET: TEST_JWT_SECRET,
});

describe('RBAC Room & Member CRUD integration', () => {
  let app: ReturnType<typeof createApp>;
  let mentorToken: string;
  let frontendToken: string;
  let adminToken: string;

  beforeEach(async () => {
    const container = createContainer(testEnv, {
      roomRepository: new InMemoryRoomRepository(),
    });
    app = createApp(container);

    mentorToken = await signTestBearerToken(TEST_JWT_SECRET, {
      sub: 'u-mentor',
      name: 'Elif Kaya',
      roles: ['mentor'],
    });
    frontendToken = await signTestBearerToken(TEST_JWT_SECRET, {
      sub: 'u-fe',
      name: 'Faruk T.',
      roles: ['frontend'],
    });
    adminToken = await signTestBearerToken(TEST_JWT_SECRET, {
      sub: 'u-admin',
      name: 'System Admin',
      roles: ['admin'],
    });
  });

  it('returns 401 when Authorization header is missing or invalid', async () => {
    const missing = await request(app).get('/api/workspace/rooms');
    expect(missing.status).toBe(401);
    expect(missing.body.code).toBe('UNAUTHORIZED');

    const invalid = await request(app)
      .get('/api/workspace/rooms')
      .set('Authorization', 'Bearer invalid-token');
    expect(invalid.status).toBe(401);
  });

  it('handles malformed JSON with 400 and Zod validation errors with 422', async () => {
    const badJson = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .set('Content-Type', 'application/json')
      .send('{"name": ');
    expect(badJson.status).toBe(400);
    expect(badJson.body.code).toBe('INVALID_JSON');

    const missingRoles = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ name: 'Secret', type: 'text', visibility: 'private', allowedRoles: [] });
    expect(missingRoles.status).toBe(422);
    expect(missingRoles.body.code).toBe('VALIDATION_ERROR');
  });

  it('creates public & private rooms, rejects duplicates (409), and filters RBAC list', async () => {
    const pub = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ name: 'Sprint Review', type: 'voice_video', visibility: 'public' });
    expect(pub.status).toBe(201);
    expect(pub.body.data.room.slug).toBe('sprint-review');

    const dup = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ name: 'Sprint Review', type: 'voice_video', visibility: 'public' });
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('ROOM_SLUG_CONFLICT');

    const priv = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        name: 'Mimari İnceleme',
        type: 'text',
        visibility: 'private',
        allowedRoles: ['mentor'],
      });
    expect(priv.status).toBe(201);
    expect(priv.body.data.room.slug).toBe('mimari-inceleme');

    const feList = await request(app)
      .get('/api/workspace/rooms')
      .set('Authorization', `Bearer ${frontendToken}`);
    expect(feList.status).toBe(200);
    expect(feList.body.data.rooms.map((r: { slug: string }) => r.slug)).toEqual([
      'sprint-review',
    ]);

    const forbiddenGet = await request(app)
      .get('/api/workspace/rooms/mimari-inceleme')
      .set('Authorization', `Bearer ${frontendToken}`);
    expect(forbiddenGet.status).toBe(403);
    expect(forbiddenGet.body.code).toBe('ROOM_FORBIDDEN');

    const adminGet = await request(app)
      .get('/api/workspace/rooms/mimari-inceleme')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminGet.status).toBe(200);
    expect(adminGet.body.data.members).toHaveLength(1);
  });

  it('enforces member RBAC, non-leaking 403 before 404, and last-admin protection (422)', async () => {
    await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        name: 'Board Room',
        type: 'text',
        visibility: 'private',
        allowedRoles: ['mentor'],
      });

    // Outsider cannot probe whether a user exists in the room (403 before 404)
    const probe = await request(app)
      .delete('/api/workspace/rooms/board-room/members/unknown-user')
      .set('Authorization', `Bearer ${frontendToken}`);
    expect(probe.status).toBe(403);

    // Admin gets 404 for unknown member
    const missingMember = await request(app)
      .delete('/api/workspace/rooms/board-room/members/unknown-user')
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(missingMember.status).toBe(404);
    expect(missingMember.body.code).toBe('MEMBER_NOT_FOUND');

    // Last admin cannot be demoted or removed
    const demoteLast = await request(app)
      .put('/api/workspace/rooms/board-room/members')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ externalUserId: 'u-mentor', role: 'member' });
    expect(demoteLast.status).toBe(422);
    expect(demoteLast.body.code).toBe('LAST_ADMIN_PROTECTED');

    const removeLast = await request(app)
      .delete('/api/workspace/rooms/board-room/members/u-mentor')
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(removeLast.status).toBe(422);
    expect(removeLast.body.code).toBe('LAST_ADMIN_PROTECTED');

    // Grant access to frontend user and verify they can now read the room
    const addMember = await request(app)
      .put('/api/workspace/rooms/board-room/members')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ externalUserId: 'u-fe', role: 'member' });
    expect(addMember.status).toBe(200);

    const feAllowed = await request(app)
      .get('/api/workspace/rooms/board-room')
      .set('Authorization', `Bearer ${frontendToken}`);
    expect(feAllowed.status).toBe(200);

    // Room update & delete lifecycle
    const patchRes = await request(app)
      .patch('/api/workspace/rooms/board-room')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ isLocked: true });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.room.isLocked).toBe(true);

    const feDelete = await request(app)
      .delete('/api/workspace/rooms/board-room')
      .set('Authorization', `Bearer ${frontendToken}`);
    expect(feDelete.status).toBe(403);

    const adminDelete = await request(app)
      .delete('/api/workspace/rooms/board-room')
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(adminDelete.status).toBe(200);
    expect(adminDelete.body.data.deletedSlug).toBe('board-room');

    const missingAfterDelete = await request(app)
      .get('/api/workspace/rooms/board-room')
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(missingAfterDelete.status).toBe(404);
  });

  it('supports deterministic 1-on-1 P2P rooms and rejects self-P2P', async () => {
    const selfP2p = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        name: 'Self Call',
        type: 'p2p',
        visibility: 'private',
        peerUserId: 'u-mentor',
      });
    expect(selfP2p.status).toBe(422);

    const p2p = await request(app)
      .post('/api/workspace/rooms')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        name: 'Mentor & Faruk',
        type: 'p2p',
        visibility: 'private',
        peerUserId: 'u-fe',
      });
    expect(p2p.status).toBe(201);
    expect(p2p.body.data.room.slug.startsWith('p2p-')).toBe(true);
    expect(p2p.body.data.room.memberCount).toBe(2);

    const peerAccess = await request(app)
      .get(`/api/workspace/rooms/${p2p.body.data.room.slug}`)
      .set('Authorization', `Bearer ${frontendToken}`);
    expect(peerAccess.status).toBe(200);
  });
});
