import type { LocaleCode } from '@domain/entities/Preferences';

const INTL_LOCALES: Record<LocaleCode, string> = {
  tr: 'tr-TR',
  en: 'en-US',
};

/** Formats a message timestamp as a short clock time, e.g. "14:32" (tr) or "2:32 PM" (en). */
export function formatMessageTime(sentAt: string, locale: LocaleCode): string {
  const date = new Date(sentAt);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
