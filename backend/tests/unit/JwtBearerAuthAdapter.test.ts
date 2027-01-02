import { describe, expect, it } from 'vitest';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { JwtBearerAuthAdapter } from '@infrastructure/auth/JwtBearerAuthAdapter';
import { signTestBearerToken } from '../helpers/authTestHelper';

const TEST_SECRET = 'unit-test-secret-with-more-than-32-chars!!';

describe('JwtBearerAuthAdapter', () => {
  const adapter = new JwtBearerAuthAdapter(TEST_SECRET);

  it('resolves userId, displayName, and normalized roles from a valid HS256 token', async () => {
    const token = await signTestBearerToken(TEST_SECRET, {
      sub: 'user-42',
      name: 'Faruk Tazeoğlu',
      roles: [' Frontend ', 'MENTOR', 'frontend'],
    });

    const user = await adapter.resolveFromBearerToken(token);
    expect(user).toEqual({
      userId: 'user-42',
      displayName: 'Faruk Tazeoğlu',
      roles: ['frontend', 'mentor'],
    });
  });

  it('falls back displayName to userId when name claim is omitted', async () => {
    const token = await signTestBearerToken(TEST_SECRET, { sub: 'user-99' });
    const user = await adapter.resolveFromBearerToken(token);

    expect(user.displayName).toBe('user-99');
    expect(user.roles).toEqual([]);
  });

  it('rejects empty, malformed, wrong-secret, missing-sub, and expired tokens', async () => {
    await expect(adapter.resolveFromBearerToken('   ')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
    await expect(adapter.resolveFromBearerToken('not-a-jwt')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );

    const wrongSecretToken = await signTestBearerToken('another-secret-that-is-different-1234', {
      sub: 'user-1',
    });
    await expect(adapter.resolveFromBearerToken(wrongSecretToken)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );

    const missingSubToken = await signTestBearerToken(TEST_SECRET, { name: 'No Sub' });
    await expect(adapter.resolveFromBearerToken(missingSubToken)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );

    const expiredToken = await signTestBearerToken(TEST_SECRET, {
      sub: 'user-1',
      expiresIn: '-10s',
    });
    await expect(adapter.resolveFromBearerToken(expiredToken)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});
