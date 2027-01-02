import { type ReactNode, useCallback, useMemo } from 'react';
import {
  isTrackReference,
  useConnectionState,
  useLocalParticipant,
  useParticipants,
  useRoomContext,
  useTracks,
  type TrackReference,
} from '@livekit/components-react';
import { ConnectionState, Track } from 'livekit-client';
import type {
  ConnectionPhase,
  MediaParticipantSnapshot,
} from '@domain/entities/MediaConnection';
import type { Participant } from '@domain/entities/Participant';
import type { ScreenShareSession } from '@domain/entities/ScreenShareSession';
import { mapMediaSnapshotsToStage } from '@domain/utils/resolveLiveKitStage';
import type { DeviceCategory } from '../workspaceTypes';
import type { LiveMediaBridgeState } from './LiveKitRoomBoundary';
import { LiveTrackRenderer } from './LiveTrackRenderer';

export interface LiveKitMediaBridgeProps {
  readonly errorMessage?: string;
  readonly onRetry: () => void;
  readonly children: (liveMedia: LiveMediaBridgeState) => ReactNode;
}

const DEVICE_KIND_MAP: Record<DeviceCategory, MediaDeviceKind> = {
  microphones: 'audioinput',
  cameras: 'videoinput',
  speakers: 'audiooutput',
};

function mapConnectionState(
  state: ConnectionState,
  errorMessage?: string,
): ConnectionPhase {
  if (errorMessage) {
    return 'error';
  }
  switch (state) {
    case ConnectionState.Connected:
      return 'connected';
    case ConnectionState.Connecting:
      return 'connecting';
    case ConnectionState.Reconnecting:
    case ConnectionState.SignalReconnecting:
      return 'reconnecting';
    case ConnectionState.Disconnected:
    default:
      return 'disconnected';
  }
}

function isRoomAdminMetadata(metadata?: string): boolean {
  if (!metadata) {
    return false;
  }
  try {
    const parsed = JSON.parse(metadata) as { role?: unknown; isAdmin?: unknown };
    return parsed.isAdmin === true || parsed.role === 'admin';
  } catch {
    return false;
  }
}

export function LiveKitMediaBridge({
  errorMessage,
  onRetry,
  children,
}: LiveKitMediaBridgeProps) {
  const room = useRoomContext();
  const connectionState = useConnectionState(room);
  const participants = useParticipants();
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();

  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: false },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  );

  const { cameraByIdentity, shareByIdentity, shareBySessionId } = useMemo(() => {
    const cameras = new Map<string, TrackReference>();
    const shares = new Map<string, TrackReference>();
    const sharesById = new Map<string, TrackReference>();

    for (const trackRef of tracks) {
      if (!isTrackReference(trackRef)) {
        continue;
      }
      const identity = trackRef.participant.identity;
      if (trackRef.source === Track.Source.Camera) {
        cameras.set(identity, trackRef);
      } else if (trackRef.source === Track.Source.ScreenShare) {
        shares.set(identity, trackRef);
        const sessionId = `${identity}-screenshare`;
        sharesById.set(sessionId, trackRef);
      }
    }

    return {
      cameraByIdentity: cameras,
      shareByIdentity: shares,
      shareBySessionId: sharesById,
    };
  }, [tracks]);

  const stage = useMemo(() => {
    const snapshots: MediaParticipantSnapshot[] = participants.map((participant, index) => {
      const shareRef = shareByIdentity.get(participant.identity);
      return {
        id: participant.identity,
        displayName: participant.name || participant.identity,
        isSpeaking: participant.isSpeaking,
        isMuted: !participant.isMicrophoneEnabled,
        isAdmin: isRoomAdminMetadata(participant.metadata),
        hasVideo: cameraByIdentity.has(participant.identity),
        ...(shareRef
          ? {
              screenShare: {
                sessionId: `${participant.identity}-screenshare`,
                startedAt: index + 1,
                resolution: '1080p',
                frameRate: 30,
              },
            }
          : {}),
      };
    });

    return mapMediaSnapshotsToStage(snapshots);
  }, [cameraByIdentity, participants, shareByIdentity]);

  const toggleMic = useCallback(() => {
    void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  }, [isMicrophoneEnabled, localParticipant]);

  const toggleCamera = useCallback(() => {
    void localParticipant.setCameraEnabled(!isCameraEnabled);
  }, [isCameraEnabled, localParticipant]);

  const toggleScreenShare = useCallback(() => {
    void localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
  }, [isScreenShareEnabled, localParticipant]);

  const switchDevice = useCallback(
    (category: DeviceCategory, deviceId: string) => {
      void room.switchActiveDevice(DEVICE_KIND_MAP[category], deviceId);
    },
    [room],
  );

  const renderScreenShareMedia = useCallback(
    (session: ScreenShareSession): ReactNode => {
      const trackRef = shareBySessionId.get(session.id);
      if (!trackRef) {
        return null;
      }
      return (
        <div className="lc-screenshare__live-surface">
          <LiveTrackRenderer
            trackRef={trackRef}
            participantName={trackRef.participant.name || trackRef.participant.identity}
            kind="screen_share"
          />
        </div>
      );
    },
    [shareBySessionId],
  );

  const renderParticipantMedia = useCallback(
    (participant: Participant): ReactNode => {
      const trackRef = cameraByIdentity.get(participant.id);
      if (!trackRef) {
        return null;
      }
      return (
        <div className="lc-participant-card__live-media">
          <LiveTrackRenderer
            trackRef={trackRef}
            participantName={participant.displayName}
            kind="camera"
          />
        </div>
      );
    },
    [cameraByIdentity],
  );

  const phase = mapConnectionState(connectionState, errorMessage);

  const bridgeState = useMemo<LiveMediaBridgeState>(
    () => ({
      phase,
      errorMessage,
      participants: stage.participants,
      screenShares: stage.screenShares,
      isMicOn: isMicrophoneEnabled,
      isCameraOn: isCameraEnabled,
      isScreenSharing: isScreenShareEnabled,
      toggleMic,
      toggleCamera,
      toggleScreenShare,
      switchDevice,
      renderScreenShareMedia,
      renderParticipantMedia,
      retryConnection: onRetry,
    }),
    [
      errorMessage,
      isCameraEnabled,
      isMicrophoneEnabled,
      isScreenShareEnabled,
      onRetry,
      phase,
      renderParticipantMedia,
      renderScreenShareMedia,
      stage.participants,
      stage.screenShares,
      switchDevice,
      toggleCamera,
      toggleMic,
      toggleScreenShare,
    ],
  );

  return <>{children(bridgeState)}</>;
}
