import type { RoomKind } from './Room';

export type ConnectionPhase =
  | 'demo'
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export type ConnectionMode = 'live' | 'demo';

export type MediaSourceKind = 'camera' | 'screen_share' | 'microphone';

export interface LiveKitConnectionConfig {
  readonly serverUrl?: string;
  readonly token?: string;
  readonly activeRoomId: string | null;
  readonly roomKind: RoomKind | null;
}

export interface MediaParticipantSnapshot {
  readonly id: string;
  readonly displayName: string;
  readonly isSpeaking: boolean;
  readonly isMuted: boolean;
  readonly isAdmin: boolean;
  readonly hasVideo: boolean;
  readonly screenShare?: {
    readonly sessionId: string;
    readonly startedAt: number;
    readonly resolution?: string;
    readonly frameRate?: number;
  };
}
