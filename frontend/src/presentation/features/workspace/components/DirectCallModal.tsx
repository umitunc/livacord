import { Mic, MicOff, PhoneCall, PhoneOff, Video, VideoOff } from 'lucide-react';
import { Button, Modal, Tooltip } from 'truncgil-uxigl/core';
import type { DirectCallSession } from '@domain/entities/DirectCallSession';
import { AvatarWithPresence, StatusBadge } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface DirectCallModalProps {
  readonly session: DirectCallSession | null;
  readonly isMicOn: boolean;
  readonly isCameraOn: boolean;
  readonly elapsedSeconds: number;
  readonly onToggleMic: () => void;
  readonly onToggleCamera: () => void;
  readonly onSimulateAnswer: () => void;
  readonly onEndCall: () => void;
}

function formatCallDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function DirectCallModal({
  session,
  isMicOn,
  isCameraOn,
  elapsedSeconds,
  onToggleMic,
  onToggleCamera,
  onSimulateAnswer,
  onEndCall,
}: DirectCallModalProps) {
  const { t } = useTranslation();

  if (!session) {
    return null;
  }

  const isConnected = session.status === 'connected';
  const statusText = isConnected
    ? t('directCall.status.connected', { duration: formatCallDuration(elapsedSeconds) })
    : t('directCall.status.ringingOutgoing', { name: session.peerName });

  const micLabel = isMicOn ? t('workspace.controls.muteMic') : t('workspace.controls.unmuteMic');
  const cameraLabel = isCameraOn
    ? t('workspace.controls.turnOffCamera')
    : t('workspace.controls.turnOnCamera');

  return (
    <Modal
      open
      onClose={onEndCall}
      size="sm"
      variant="glass"
      tone="primary"
      title={session.peerName}
      subtitle={t('directCall.modal.subtitle')}
      icon={<PhoneCall size={18} aria-hidden="true" />}
      closeOnEscape
      footer={
        <div className="lc-direct-call__footer">
          {isConnected ? (
            <div className="lc-direct-call__media-actions">
              <Tooltip content={micLabel}>
                <Button
                  type="button"
                  variant="glass"
                  size="sm"
                  pill
                  iconOnly
                  toggleable
                  pressed={isMicOn}
                  onPressedChange={onToggleMic}
                  aria-label={t('workspace.controls.microphone')}
                >
                  {isMicOn ? (
                    <Mic size={16} aria-hidden="true" />
                  ) : (
                    <MicOff size={16} aria-hidden="true" />
                  )}
                </Button>
              </Tooltip>

              <Tooltip content={cameraLabel}>
                <Button
                  type="button"
                  variant="glass"
                  size="sm"
                  pill
                  iconOnly
                  toggleable
                  pressed={isCameraOn}
                  onPressedChange={onToggleCamera}
                  aria-label={t('workspace.controls.camera')}
                >
                  {isCameraOn ? (
                    <Video size={16} aria-hidden="true" />
                  ) : (
                    <VideoOff size={16} aria-hidden="true" />
                  )}
                </Button>
              </Tooltip>
            </div>
          ) : (
            <Button
              type="button"
              variant="tonal"
              size="sm"
              pill
              leadingIcon={<PhoneCall size={14} aria-hidden="true" />}
              onClick={onSimulateAnswer}
            >
              {t('directCall.action.simulateAnswer')}
            </Button>
          )}

          <Button
            type="button"
            variant="danger"
            size="sm"
            pill
            leadingIcon={<PhoneOff size={14} aria-hidden="true" />}
            onClick={onEndCall}
          >
            {isConnected ? t('directCall.action.end') : t('directCall.action.cancel')}
          </Button>
        </div>
      }
    >
      <div className="lc-direct-call__body">
        <StatusBadge variant="private" size="xs" labelKey="directCall.badge.private" />

        <div
          className={
            isConnected
              ? 'lc-direct-call__avatar-halo lc-direct-call__avatar-halo--connected'
              : 'lc-direct-call__avatar-halo lc-direct-call__avatar-halo--ringing'
          }
        >
          <AvatarWithPresence
            name={session.peerName}
            size="lg"
            status="online"
            isSpeaking={isConnected}
          />
        </div>

        <p className="lc-direct-call__status" role="status" aria-live="polite">
          {statusText}
        </p>
      </div>
    </Modal>
  );
}
