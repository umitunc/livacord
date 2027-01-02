import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';

export interface AuthResolverPort {
  resolveFromBearerToken(token: string): Promise<AuthenticatedUser>;
}
