import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConnectionState, Track } from 'livekit-client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CallStage } from '@presentation/features/workspace/components/CallStage';
import { ConnectionStatusPill } from '@presentation/features/workspace/components/ConnectionStatusPill';
import { LiveKitRoomBoundary } from '@presentation/features/workspace/components/LiveKitRoomBoundary';
import { WorkspaceProvider } from '@presentation/providers/WorkspaceProvider';

const mockSetMic = vi.fn().mockResolvedValue(undefined);
const mockSetCam = vi.fn().mockResolvedValue(undefined);
const mockSetShare = vi.fn().mockResolvedValue(undefined);
const mockSwitchDevice = vi.fn().mockResolvedValue(undefined);

let mockConnectionState: ConnectionState = ConnectionState.Connected;
let mockTracks: unknown[] = [];

vi.mock('@livekit/components-react', () => ({
  LiveKitRoom: ({ children }: { children: ReactNode }) => (
    <div data-testid="mock-livekit-room">{children}</div>
  ),
  RoomAudioRenderer: () => <div data-testid="mock-room-audio-renderer" />,
  VideoTrack: (props: {
    'aria-label'?: string;
    'data-livekit-source'?: string;
    className?: string;
  }) => (
    <video
      data-testid={`mock-video-${props['data-livekit-source'] ?? 'unknown'}`}
      aria-label={props['aria-label']}
      className={props.className}
    />
  ),
  isTrackReference: (trackRef: unknown) =>
    Boolean(trackRef && typeof trackRef === 'object' && 'publication' in trackRef),
  useRoomContext: () => ({ switchActiveDevice: mockSwitchDevice }),
  useConnectionState: () => mockConnectionState,
  useParticipants: () => [
    {
      identity: 'alice',
      name: 'Alice Mentor',
      isSpeaking: true,
      isMicrophoneEnabled: true,
      metadata: JSON.stringify({ role: 'admin' }),
    },
  ],
  useLocalParticipant: () => ({
    localParticipant: {
      setMicrophoneEnabled: mockSetMic,
      setCameraEnabled: mockSetCam,
      setScreenShareEnabled: mockSetShare,
    },
    isMicrophoneEnabled: true,
    isCameraEnabled: true,
    isScreenShareEnabled: false,
  }),
  useTracks: () => mockTracks,
}));

function renderWithWorkspace(node: ReactNode) {
  return render(
    <WorkspaceProvider defaultTheme="dark" locale="en">
      {node}
    </WorkspaceProvider>,
  );
}

describe('LiveKitRoomBoundary & LiveKitMediaBridge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectionState = ConnectionState.Connected;
    mockTracks = [
      {
        participant: { identity: 'alice', name: 'Alice Mentor' },
        source: Track.Source.ScreenShare,
        publication: { trackSid: 'TR_share_1' },
      },
      {
        participant: { identity: 'alice', name: 'Alice Mentor' },
        source: Track.Source.Camera,
        publication: { trackSid: 'TR_cam_1' },
      },
    ];
  });

  it('mounts RoomAudioRenderer, renders ScreenShare spotlight video, and wires toggles in live mode', async () => {
    const user = userEvent.setup();

    const { container } = renderWithWorkspace(
      <LiveKitRoomBoundary
        activeRoomId="sprint-review"
        roomKind="video"
        serverUrl="wss://rtc.example.com"
        token="ephemeral-jwt"
      >
        {(liveMedia) =>
          liveMedia ? (
            <>
              <ConnectionStatusPill phase={liveMedia.phase} />
              <button type="button" onClick={liveMedia.toggleMic}>
                mic
              </button>
              <button type="button" onClick={liveMedia.toggleCamera}>
                cam
              </button>
              <button type="button" onClick={liveMedia.toggleScreenShare}>
                share
              </button>
              <CallStage
                activeRoomId="sprint-review"
                activeRoomKind="video"
                participants={liveMedia.participants}
                screenShares={liveMedia.screenShares}
                renderScreenShareMedia={liveMedia.renderScreenShareMedia}
                renderParticipantMedia={liveMedia.renderParticipantMedia}
              />
            </>
          ) : null
        }
      </LiveKitRoomBoundary>,
    );

    expect(container.querySelectorAll('iframe')).toHaveLength(0);
    expect(screen.getByTestId('mock-livekit-room')).toBeInTheDocument();
    expect(screen.getByTestId('mock-room-audio-renderer')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Live');

    const shareVideo = screen.getByTestId('mock-video-screen_share');
    expect(shareVideo).toHaveAttribute('aria-label', 'Alice Mentor live screen share');

    await user.click(screen.getByRole('button', { name: 'mic' }));
    await user.click(screen.getByRole('button', { name: 'cam' }));
    await user.click(screen.getByRole('button', { name: 'share' }));

    expect(mockSetMic).toHaveBeenCalledWith(false);
    expect(mockSetCam).toHaveBeenCalledWith(false);
    expect(mockSetShare).toHaveBeenCalledWith(true);
  });

  it('stays in demo mode with zero LiveKitRoom mount when token is missing', () => {
    renderWithWorkspace(
      <LiveKitRoomBoundary activeRoomId="sprint-review" roomKind="video">
        {(liveMedia) => (
          <div data-testid="fallback-mode">{liveMedia === null ? 'demo' : 'live'}</div>
        )}
      </LiveKitRoomBoundary>,
    );

    expect(screen.getByTestId('fallback-mode')).toHaveTextContent('demo');
    expect(screen.queryByTestId('mock-livekit-room')).not.toBeInTheDocument();
    expect(screen.queryByTestId('mock-room-audio-renderer')).not.toBeInTheDocument();
  });

  it('renders ConnectionStatusPill for live phases and hides it in demo mode', () => {
    const { rerender } = renderWithWorkspace(<ConnectionStatusPill phase="demo" />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    rerender(
      <WorkspaceProvider defaultTheme="dark" locale="en">
        <ConnectionStatusPill phase="connecting" />
      </WorkspaceProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Connecting…');

    rerender(
      <WorkspaceProvider defaultTheme="dark" locale="en">
        <ConnectionStatusPill phase="reconnecting" />
      </WorkspaceProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Reconnecting…');

    rerender(
      <WorkspaceProvider defaultTheme="dark" locale="en">
        <ConnectionStatusPill phase="error" />
      </WorkspaceProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Connection error');
  });
});
