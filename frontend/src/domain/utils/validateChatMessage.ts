export const MAX_CHAT_MESSAGE_LENGTH = 1000;

export type ChatMessageValidationError = 'messageEmpty' | 'messageTooLong';

export type ChatMessageValidationResult =
  | { readonly isValid: true; readonly body: string }
  | { readonly isValid: false; readonly error: ChatMessageValidationError };

/** Normalizes line endings and trims surrounding whitespace before sending. */
export function normalizeChatMessage(body: string): string {
  return body.replace(/\r\n?/g, '\n').trim();
}

export function validateChatMessage(body: string): ChatMessageValidationResult {
  const normalized = normalizeChatMessage(body);

  if (normalized.length === 0) {
    return { isValid: false, error: 'messageEmpty' };
  }
  if (normalized.length > MAX_CHAT_MESSAGE_LENGTH) {
    return { isValid: false, error: 'messageTooLong' };
  }
  return { isValid: true, body: normalized };
}
