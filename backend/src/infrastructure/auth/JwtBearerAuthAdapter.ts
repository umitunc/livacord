import { jwtVerify } from 'jose';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { normalizeAllowedRoles } from '@domain/policies/RoomAccessPolicy';
import type { AuthResolverPort } from '@domain/ports/AuthResolverPort';

/**
 * Verifies HS256 Bearer JWT tokens for standalone mode.
 * Production code performs verification only; test signing helpers live in `tests/helpers/`.
 */
export class JwtBearerAuthAdapter implements AuthResolverPort {
  private readonly secretKey: Uint8Array;

  constructor(jwtSecret: string) {
    this.secretKey = new TextEncoder().encode(jwtSecret);
  }

  async resolveFromBearerToken(token: string): Promise<AuthenticatedUser> {
    const trimmed = token.trim();
    if (trimmed.length === 0) {
      throw new UnauthorizedError('Bearer token is missing');
    }

    try {
      const { payload } = await jwtVerify(trimmed, this.secretKey, {
        algorithms: ['HS256'],
      });

      const userId = typeof payload.sub === 'string' ? payload.sub.trim() : '';
      if (userId.length === 0) {
        throw new UnauthorizedError('Token subject (sub) claim is missing');
      }

      const displayName =
        typeof payload.name === 'string' && payload.name.trim().length > 0
          ? payload.name.trim()
          : userId;

      const rawRoles = Array.isArray(payload.roles)
        ? payload.roles.filter((role): role is string => typeof role === 'string')
        : [];

      return {
        userId,
        displayName,
        roles: normalizeAllowedRoles(rawRoles),
      };
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError('Invalid or expired bearer token');
    }
  }
}
