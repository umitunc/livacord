import type {
  ConnectionMode,
  MediaParticipantSnapshot,
} from '@domain/entities/MediaConnection';
import type { Participant } from '@domain/entities/Participant';
import type { RoomKind } from '@domain/entities/Room';
import type { ScreenShareSession } from '@domain/entities/ScreenShareSession';

export interface ResolveConnectionModeInput {
  readonly serverUrl?: string;
  readonly token?: string;
  readonly roomType: RoomKind | null;
}

export interface MappedLiveKitStage {
  readonly participants: Participant[];
  readonly screenShares: ScreenShareSession[];
}

/**
 * Selects `'live'` only when a non-text room is active and both signaling URL
 * and ephemeral token are non-empty; otherwise safely falls back to `'demo'`.
 */
export function resolveConnectionMode(input: ResolveConnectionModeInput): ConnectionMode {
  if (!input.roomType || input.roomType === 'text') {
    return 'demo';
  }

  const serverUrl = input.serverUrl?.trim() ?? '';
  const token = input.token?.trim() ?? '';
  if (serverUrl.length === 0 || token.length === 0) {
    return 'demo';
  }

  return 'live';
}

/**
 * Pure mapper converting LiveKit participant snapshots into domain
 * `Participant` and `ScreenShareSession` lists compatible with `resolveSpotlight`.
 */
export function mapMediaSnapshotsToStage(
  snapshots: readonly MediaParticipantSnapshot[],
): MappedLiveKitStage {
  const participants: Participant[] = [];
  const screenShares: ScreenShareSession[] = [];

  for (const snapshot of snapshots) {
    participants.push({
      id: snapshot.id,
      displayName: snapshot.displayName,
      presence: 'online',
      isSpeaking: snapshot.isSpeaking,
      isMuted: snapshot.isMuted,
      isAdmin: snapshot.isAdmin,
      hasVideo: snapshot.hasVideo,
    });

    if (snapshot.screenShare) {
      screenShares.push({
        id: snapshot.screenShare.sessionId,
        participantId: snapshot.id,
        startedAt: snapshot.screenShare.startedAt,
        resolution: snapshot.screenShare.resolution,
        frameRate: snapshot.screenShare.frameRate,
      });
    }
  }

  return { participants, screenShares };
}
