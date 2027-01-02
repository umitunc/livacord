import type { ConnectionMode, ConnectionPhase } from '@domain/entities/MediaConnection';

export interface MediaControlHandlers {
  readonly toggleMicrophone: () => Promise<void>;
  readonly toggleCamera: () => Promise<void>;
  readonly toggleScreenShare: () => Promise<void>;
  readonly disconnect: () => Promise<void>;
}

export interface RoomConnectionPort {
  readonly mode: ConnectionMode;
  readonly phase: ConnectionPhase;
  readonly errorMessage?: string;
  readonly controls: MediaControlHandlers;
}
