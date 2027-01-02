import { describe, expect, it } from 'vitest';
import {
  buildDeterministicP2PSlug,
  isValidRoomSlug,
  MAX_ROOM_SLUG_LENGTH,
  normalizeRoomSlug,
} from '@domain/valueObjects/RoomSlug';

describe('normalizeRoomSlug', () => {
  it('transliterates Turkish characters and converts spaces to hyphens', () => {
    expect(normalizeRoomSlug('  Mimari İnceleme — Çağrı Odası  ')).toBe(
      'mimari-inceleme-cagri-odasi',
    );
    expect(normalizeRoomSlug('Ürün Geliştirme Şubesi ÖĞÜÇİ')).toBe(
      'urun-gelistirme-subesi-oguci',
    );
  });

  it('collapses repeated separators and trims leading/trailing hyphens', () => {
    expect(normalizeRoomSlug('---sprint___review///01---')).toBe('sprint-review-01');
  });

  it('caps slug length at MAX_ROOM_SLUG_LENGTH without trailing hyphens', () => {
    const raw = `a-${'b'.repeat(MAX_ROOM_SLUG_LENGTH + 20)}`;
    const slug = normalizeRoomSlug(raw);

    expect(slug.length).toBeLessThanOrEqual(MAX_ROOM_SLUG_LENGTH);
    expect(slug.endsWith('-')).toBe(false);
  });
});

describe('isValidRoomSlug', () => {
  it.each(['general-chat', 'ab', 'room-123', `a${'b'.repeat(MAX_ROOM_SLUG_LENGTH - 1)}`])(
    'accepts valid slug "%s"',
    (slug) => {
      expect(isValidRoomSlug(slug)).toBe(true);
    },
  );

  it.each([
    '',
    'a',
    '-leading-hyphen',
    'UPPERCASE',
    'has space',
    'bad_underscore',
    'slash/here',
    'a'.repeat(MAX_ROOM_SLUG_LENGTH + 1),
  ])('rejects invalid slug "%s"', (slug) => {
    expect(isValidRoomSlug(slug)).toBe(false);
  });
});

describe('buildDeterministicP2PSlug', () => {
  it('produces the same valid slug regardless of user ID order', () => {
    const first = buildDeterministicP2PSlug('user-alice', 'user-bob');
    const second = buildDeterministicP2PSlug('user-bob', 'user-alice');

    expect(first).toBe(second);
    expect(first.startsWith('p2p-')).toBe(true);
    expect(isValidRoomSlug(first)).toBe(true);
  });

  it('produces distinct slugs for distinct user pairs', () => {
    expect(buildDeterministicP2PSlug('user-alice', 'user-bob')).not.toBe(
      buildDeterministicP2PSlug('user-alice', 'user-carol'),
    );
  });
});
