import { describe, expect, it } from 'vitest';
import {
  APP_ROUTE_HASHES,
  DEFAULT_APP_ROUTE,
  extractRoomFromHash,
  requiresAuthentication,
  resolveAppRoute,
} from '@presentation/routing/appRoutes';

describe('resolveAppRoute', () => {
  it('resolves every known hash to its route', () => {
    expect(resolveAppRoute(APP_ROUTE_HASHES.login)).toBe('login');
    expect(resolveAppRoute(APP_ROUTE_HASHES.register)).toBe('register');
    expect(resolveAppRoute(APP_ROUTE_HASHES.workspace)).toBe('workspace');
    expect(resolveAppRoute(APP_ROUTE_HASHES.forbidden)).toBe('forbidden');
  });

  it('resolves known hashes that include query parameters', () => {
    expect(resolveAppRoute('#/forbidden?room=board-room')).toBe('forbidden');
  });

  it.each(['', '#', '#/', '#/unknown', '#/workspace/extra'])(
    'falls back to the default route for "%s"',
    (hash) => {
      expect(resolveAppRoute(hash)).toBe(DEFAULT_APP_ROUTE);
    },
  );

  it('uses the login screen as the default route', () => {
    expect(DEFAULT_APP_ROUTE).toBe('login');
  });
});

describe('requiresAuthentication', () => {
  it('protects the workspace and forbidden routes', () => {
    expect(requiresAuthentication('workspace')).toBe(true);
    expect(requiresAuthentication('forbidden')).toBe(true);
  });

  it('keeps the login and register routes public', () => {
    expect(requiresAuthentication('login')).toBe(false);
    expect(requiresAuthentication('register')).toBe(false);
  });
});

describe('extractRoomFromHash', () => {
  it('extracts and trims the room query parameter when present', () => {
    expect(extractRoomFromHash('#/forbidden?room=board-room')).toBe('board-room');
    expect(extractRoomFromHash('#/forbidden?room=%20Mimari%20%C4%B0nceleme%20')).toBe(
      'Mimari İnceleme',
    );
  });

  it('returns undefined when no valid room parameter is present', () => {
    expect(extractRoomFromHash('#/forbidden')).toBeUndefined();
    expect(extractRoomFromHash('#/forbidden?room=   ')).toBeUndefined();
    expect(extractRoomFromHash('#/forbidden?other=1')).toBeUndefined();
  });
});
