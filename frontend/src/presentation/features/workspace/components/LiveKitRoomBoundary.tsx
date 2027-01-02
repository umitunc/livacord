import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import type { ConnectionPhase } from '@domain/entities/MediaConnection';
import type { Participant } from '@domain/entities/Participant';
import type { RoomKind } from '@domain/entities/Room';
import type { ScreenShareSession } from '@domain/entities/ScreenShareSession';
import { resolveConnectionMode } from '@domain/utils/resolveLiveKitStage';
import { buildDefaultRoomOptions } from '@infrastructure/livekit/livekitConfig';
import { useTranslation } from '@presentation/hooks/useTranslation';
import type { DeviceCategory } from '../workspaceTypes';
import { LiveKitMediaBridge } from './LiveKitMediaBridge';

export interface LiveMediaBridgeState {
  readonly phase: ConnectionPhase;
  readonly errorMessage?: string;
  readonly participants: readonly Participant[];
  readonly screenShares: readonly ScreenShareSession[];
  readonly isMicOn: boolean;
  readonly isCameraOn: boolean;
  readonly isScreenSharing: boolean;
  readonly toggleMic: () => void;
  readonly toggleCamera: () => void;
  readonly toggleScreenShare: () => void;
  readonly switchDevice: (category: DeviceCategory, deviceId: string) => void;
  readonly renderScreenShareMedia: (session: ScreenShareSession) => ReactNode;
  readonly renderParticipantMedia: (participant: Participant) => ReactNode;
  readonly retryConnection: () => void;
}

export interface LiveKitRoomBoundaryProps {
  readonly activeRoomId: string | null;
  readonly roomKind: RoomKind | null;
  readonly serverUrl?: string;
  readonly token?: string;
  readonly onDisconnected?: () => void;
  readonly onConnectionError?: (error: Error) => void;
  readonly children: (liveMedia: LiveMediaBridgeState | null) => ReactNode;
}

/**
 * Dual-mode LiveKit boundary:
 * - `'live'` mode mounts native `<LiveKitRoom key={activeRoomId}>` (`audio={false}`,
 *   `video={false}`) and `<RoomAudioRenderer />` natively without embedded frames.
 * - `'demo'` mode renders children directly with zero WebSocket attempts.
 */
export function LiveKitRoomBoundary({
  activeRoomId,
  roomKind,
  serverUrl,
  token,
  onDisconnected,
  onConnectionError,
  children,
}: LiveKitRoomBoundaryProps) {
  const { t } = useTranslation();
  const [connectionError, setConnectionError] = useState<string | undefined>(undefined);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);

  const mode = resolveConnectionMode({ serverUrl, token, roomType: roomKind });
  const roomOptions = useMemo(() => buildDefaultRoomOptions(), []);

  const handleDisconnected = useCallback(() => {
    setConnectionError(undefined);
    onDisconnected?.();
  }, [onDisconnected]);

  const handleError = useCallback(
    (error: Error) => {
      setConnectionError(error.message);
      onConnectionError?.(error);
    },
    [onConnectionError],
  );

  const handleRetry = useCallback(() => {
    setConnectionError(undefined);
    setReconnectAttempt((attempt) => attempt + 1);
  }, []);

  if (mode !== 'live' || !activeRoomId || !serverUrl || !token) {
    return <>{children(null)}</>;
  }

  return (
    <LiveKitRoom
      key={`${activeRoomId}:${reconnectAttempt}`}
      serverUrl={serverUrl}
      token={token}
      connect={true}
      audio={false}
      video={false}
      options={roomOptions}
      onDisconnected={handleDisconnected}
      onError={handleError}
    >
      <div className="lc-lk-audio-region" aria-label={t('livekit.aria.audioRenderer')}>
        <RoomAudioRenderer />
      </div>
      <LiveKitMediaBridge
        errorMessage={connectionError}
        onRetry={handleRetry}
      >
        {children}
      </LiveKitMediaBridge>
    </LiveKitRoom>
  );
}
