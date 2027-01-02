import { VideoPresets, type RoomOptions } from 'livekit-client';

export interface LiveKitEnvLike {
  readonly VITE_LIVEKIT_URL?: string;
}

/**
 * Safely reads the public LiveKit signaling WebSocket URL from Vite env.
 * Server secrets (API key / secret) are strictly forbidden on the frontend.
 */
export function readEnvLiveKitUrl(
  env: LiveKitEnvLike = (import.meta as ImportMeta & { readonly env?: LiveKitEnvLike }).env ?? {},
): string | undefined {
  const raw = env.VITE_LIVEKIT_URL;
  if (typeof raw !== 'string') {
    return undefined;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function buildDefaultRoomOptions(): RoomOptions {
  return {
    adaptiveStream: true,
    dynacast: true,
    publishDefaults: {
      simulcast: true,
      videoEncoding: VideoPresets.h720.encoding,
      screenShareEncoding: {
        maxBitrate: 4_000_000,
        maxFramerate: 30,
      },
      screenShareSimulcastLayers: [VideoPresets.h720, VideoPresets.h1080],
    },
  };
}
