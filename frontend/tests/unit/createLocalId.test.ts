import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLocalId } from '@presentation/features/chat/utils/createLocalId';

describe('createLocalId', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses crypto.randomUUID when it is available', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'uuid-1' });
    expect(createLocalId('msg')).toBe('msg-uuid-1');
  });

  it('falls back to a generated id outside secure contexts', () => {
    vi.stubGlobal('crypto', {});
    expect(createLocalId('msg')).toMatch(/^msg-[a-z0-9]+-[a-z0-9]+$/);
  });

  it('returns different ids on consecutive fallback calls', () => {
    vi.stubGlobal('crypto', undefined);
    expect(createLocalId('note')).not.toBe(createLocalId('note'));
  });
});
