import { SignJWT } from 'jose';

export interface TestTokenPayload {
  readonly sub?: string;
  readonly name?: string;
  readonly roles?: readonly string[];
  readonly expiresIn?: string;
}

/**
 * Test-only HS256 JWT signer used by unit and Supertest integration suites.
 * Never imported by production code under `src/`.
 */
export async function signTestBearerToken(
  secret: string,
  payload: TestTokenPayload = {},
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  const claims: Record<string, unknown> = {};

  if (payload.name !== undefined) {
    claims.name = payload.name;
  }
  if (payload.roles !== undefined) {
    claims.roles = [...payload.roles];
  }

  const jwt = new SignJWT(claims).setProtectedHeader({ alg: 'HS256' }).setIssuedAt();
  if (payload.sub !== undefined) {
    jwt.setSubject(payload.sub);
  }
  jwt.setExpirationTime(payload.expiresIn ?? '10m');

  return jwt.sign(key);
}
