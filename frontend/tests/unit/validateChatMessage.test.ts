import { describe, expect, it } from 'vitest';
import {
  MAX_CHAT_MESSAGE_LENGTH,
  normalizeChatMessage,
  validateChatMessage,
} from '@domain/utils/validateChatMessage';

describe('normalizeChatMessage', () => {
  it('trims surrounding whitespace', () => {
    expect(normalizeChatMessage('  merhaba  ')).toBe('merhaba');
  });

  it('converts Windows and old Mac line endings to \\n', () => {
    expect(normalizeChatMessage('a\r\nb\rc')).toBe('a\nb\nc');
  });
});

describe('validateChatMessage', () => {
  it.each(['', '   ', '\n\t'])('rejects blank message %j', (body) => {
    expect(validateChatMessage(body)).toEqual({ isValid: false, error: 'messageEmpty' });
  });

  it('accepts a message and returns the normalized body', () => {
    expect(validateChatMessage('  Kodu pushladım ')).toEqual({
      isValid: true,
      body: 'Kodu pushladım',
    });
  });

  it('accepts a message exactly at the length limit', () => {
    expect(validateChatMessage('a'.repeat(MAX_CHAT_MESSAGE_LENGTH)).isValid).toBe(true);
  });

  it('rejects a message over the length limit', () => {
    expect(validateChatMessage('a'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1))).toEqual({
      isValid: false,
      error: 'messageTooLong',
    });
  });

  it('measures the limit after trimming', () => {
    const padded = `  ${'a'.repeat(MAX_CHAT_MESSAGE_LENGTH)}  `;
    expect(validateChatMessage(padded).isValid).toBe(true);
  });
});
