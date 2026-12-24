import { describe, expect, it } from 'vitest';
import { formatMessageTime } from '@presentation/features/chat/utils/formatMessageTime';

describe('formatMessageTime', () => {
  it('uses the 24-hour clock in Turkish', () => {
    expect(formatMessageTime('2026-12-24T14:32:00', 'tr')).toBe('14:32');
  });

  it('uses the 12-hour clock in English', () => {
    expect(formatMessageTime('2026-12-24T14:32:00', 'en')).toMatch(/^2:32\s?PM$/u);
  });

  it('returns an empty string for an invalid timestamp', () => {
    expect(formatMessageTime('not-a-date', 'tr')).toBe('');
  });
});
