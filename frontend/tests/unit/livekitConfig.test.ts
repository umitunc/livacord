import { describe, expect, it } from 'vitest';
import {
  buildDefaultRoomOptions,
  readEnvLiveKitUrl,
} from '@infrastructure/livekit/livekitConfig';

describe('readEnvLiveKitUrl', () => {
  it('returns trimmed signaling URL when present', () => {
    expect(readEnvLiveKitUrl({ VITE_LIVEKIT_URL: '  wss://rtc.example.com  ' })).toBe(
      'wss://rtc.example.com',
    );
  });

  it('returns undefined when missing or whitespace-only', () => {
    expect(readEnvLiveKitUrl({})).toBeUndefined();
    expect(readEnvLiveKitUrl({ VITE_LIVEKIT_URL: '' })).toBeUndefined();
    expect(readEnvLiveKitUrl({ VITE_LIVEKIT_URL: '   ' })).toBeUndefined();
  });
});

describe('buildDefaultRoomOptions', () => {
  it('enables adaptiveStream, dynacast, simulcast, and screen share defaults', () => {
    const options = buildDefaultRoomOptions();

    expect(options.adaptiveStream).toBe(true);
    expect(options.dynacast).toBe(true);
    expect(options.publishDefaults?.simulcast).toBe(true);
    expect(options.publishDefaults?.screenShareSimulcastLayers).toHaveLength(2);
    expect(options.publishDefaults?.screenShareEncoding?.maxBitrate).toBeGreaterThan(0);
  });
});
