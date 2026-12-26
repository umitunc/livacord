/**
 * Generates an id for locally created chat items. `crypto.randomUUID` only exists in
 * secure contexts (https or localhost), so testing over a LAN IP falls back to a
 * time + random based id instead of throwing.
 */
export function createLocalId(prefix: string): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  if (uuid) {
    return `${prefix}-${uuid}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
