export type AppRoute = 'login' | 'register' | 'workspace' | 'forbidden';

export const DEFAULT_APP_ROUTE: AppRoute = 'login';

export const APP_ROUTE_HASHES: Record<AppRoute, string> = {
  login: '#/login',
  register: '#/register',
  workspace: '#/workspace',
  forbidden: '#/forbidden',
};

/** Routes that are only reachable with an active session (guarded by `AuthGuard`). */
const PROTECTED_APP_ROUTES: ReadonlySet<AppRoute> = new Set<AppRoute>([
  'workspace',
  'forbidden',
]);

export function requiresAuthentication(route: AppRoute): boolean {
  return PROTECTED_APP_ROUTES.has(route);
}

/**
 * Minimal hash routing for M1 (no router dependency yet).
 * Unknown or empty hashes fall back to the login screen.
 */
export function resolveAppRoute(hash: string): AppRoute {
  const baseHash = hash.split('?')[0] ?? '';
  const match = (Object.keys(APP_ROUTE_HASHES) as AppRoute[]).find(
    (route) => APP_ROUTE_HASHES[route] === baseHash,
  );
  return match ?? DEFAULT_APP_ROUTE;
}

export function extractRoomFromHash(hash: string): string | undefined {
  const queryIndex = hash.indexOf('?');
  if (queryIndex === -1) {
    return undefined;
  }
  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  const rawRoom = params.get('room')?.trim();
  return rawRoom && rawRoom.length > 0 ? rawRoom : undefined;
}
