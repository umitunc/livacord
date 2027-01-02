export const MIN_ROOM_SLUG_LENGTH = 2;
export const MAX_ROOM_SLUG_LENGTH = 64;

const ROOM_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,63}$/;

const TURKISH_CHAR_MAP: Readonly<Record<string, string>> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

function transliterateTurkish(input: string): string {
  let output = '';
  for (const char of input) {
    output += TURKISH_CHAR_MAP[char] ?? char;
  }
  return output;
}

/**
 * Normalizes free-form text (including Turkish characters) into a URL-safe
 * lowercase kebab-case room slug.
 */
export function normalizeRoomSlug(raw: string): string {
  return transliterateTurkish(raw.trim())
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_ROOM_SLUG_LENGTH)
    .replace(/-+$/g, '');
}

export function isValidRoomSlug(slug: string): boolean {
  return (
    slug.length >= MIN_ROOM_SLUG_LENGTH &&
    slug.length <= MAX_ROOM_SLUG_LENGTH &&
    ROOM_SLUG_PATTERN.test(slug)
  );
}

/**
 * Builds a deterministic, symmetric slug for a 1-on-1 P2P room so the same
 * pair of users always resolves to the same private room regardless of order.
 */
export function buildDeterministicP2PSlug(userIdA: string, userIdB: string): string {
  const [first, second] = [userIdA.trim(), userIdB.trim()].sort((left, right) =>
    left.localeCompare(right),
  );
  const hash = fnv1aHex(`${first}::${second}`);
  return `p2p-${hash}`;
}

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
