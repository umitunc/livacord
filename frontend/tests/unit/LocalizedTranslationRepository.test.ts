import { describe, expect, it } from 'vitest';
import { LocalizedTranslationRepository } from '@infrastructure/i18n/LocalizedTranslationRepository';

describe('LocalizedTranslationRepository', () => {
  const repository = new LocalizedTranslationRepository();

  it('returns distinct Turkish and English dictionaries with identical keys', () => {
    const tr = repository.getDictionary('tr');
    const en = repository.getDictionary('en');

    const trKeys = Object.keys(tr).sort();
    const enKeys = Object.keys(en).sort();

    expect(trKeys).toEqual(enKeys);
    expect(tr['common.locale.code']).toBe('TR');
    expect(en['common.locale.code']).toBe('EN');
    expect(tr['forbidden.badge']).toBe('HTTP 403 · FORBIDDEN');
    expect(en['forbidden.badge']).toBe('HTTP 403 · FORBIDDEN');
    expect(tr['moderation.createRoom.title']).toBe('Yeni Oda Oluştur');
    expect(en['moderation.createRoom.title']).toBe('Create New Room');
  });

  it('ensures every translation entry in both locales is a non-empty string', () => {
    for (const locale of ['tr', 'en'] as const) {
      const dictionary = repository.getDictionary(locale);
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value.trim().length, `Empty translation for ${locale}:${key}`).toBeGreaterThan(0);
      }
    }
  });
});
