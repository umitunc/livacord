import type { ReactNode } from 'react';
import { AudioLines, MicOff, PhoneCall, VideoOff } from 'lucide-react';
import { Button, Tooltip } from 'truncgil-uxigl/core';
import type { Participant } from '@domain/entities/Participant';
import { AvatarWithPresence, StatusBadge } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface ParticipantCardProps {
  readonly participant: Participant;
  readonly isLocalUser?: boolean;
  readonly videoNode?: ReactNode;
  readonly onStartDirectCall?: (participant: Participant) => void;
  readonly moderationControl?: ReactNode;
}

export function ParticipantCard({
  participant,
  isLocalUser = false,
  videoNode,
  onStartDirectCall,
  moderationControl,
}: ParticipantCardProps) {
  const { t } = useTranslation();
  const isActivelySpeaking = participant.isSpeaking && !participant.isMuted;
  const canStartCall = Boolean(onStartDirectCall) && !isLocalUser;
  const callLabel = t('directCall.action.callPeer', { name: participant.displayName });

  const cardClasses = [
    'lc-participant-card',
    isActivelySpeaking ? 'lc-participant-card--speaking' : '',
    participant.hasVideo ? 'lc-participant-card--video' : 'lc-participant-card--audio-only',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={cardClasses} data-participant-id={participant.id}>
      {!participant.hasVideo ? (
        <span
          className="lc-participant-card__cam-pill"
          title={t('workspace.grid.cameraOff')}
          aria-label={t('workspace.grid.cameraOff')}
        >
          <VideoOff size={12} aria-hidden="true" />
        </span>
      ) : null}

      {canStartCall || moderationControl ? (
        <div className="lc-participant-card__actions">
          {canStartCall ? (
            <Tooltip content={callLabel}>
              <Button
                type="button"
                variant="glass"
                size="xs"
                pill
                iconOnly
                aria-label={callLabel}
                onClick={() => onStartDirectCall?.(participant)}
              >
                <PhoneCall size={13} aria-hidden="true" />
              </Button>
            </Tooltip>
          ) : null}
          {moderationControl}
        </div>
      ) : null}

      <div className="lc-participant-card__media">
        {videoNode ?? (
          <div
            className={
              participant.hasVideo
                ? 'lc-participant-card__avatar-frame lc-participant-card__avatar-frame--video'
                : 'lc-participant-card__avatar-frame lc-participant-card__avatar-frame--ring'
            }
          >
            <AvatarWithPresence
              name={participant.displayName}
              size="lg"
              status={participant.presence}
              isSpeaking={isActivelySpeaking}
            />
          </div>
        )}
      </div>

      <footer className="lc-participant-card__footer">
        <div className="lc-participant-card__identity">
          {isActivelySpeaking ? (
            <AudioLines
              size={13}
              className="lc-participant-card__wave"
              aria-label={t('workspace.grid.speaking')}
            />
          ) : null}
          <span className="lc-participant-card__name">{participant.displayName}</span>
          {participant.isAdmin ? (
            <StatusBadge
              variant="admin"
              size="xs"
              labelKey="moderation.badge.roomAdmin"
              showIcon={false}
              className="lc-participant-card__admin-badge"
            />
          ) : null}
        </div>

        {participant.isMuted ? (
          <span
            className="lc-participant-card__mute-pill"
            title={t('common.status.muted')}
            aria-label={t('common.status.muted')}
          >
            <MicOff size={13} aria-hidden="true" />
          </span>
        ) : null}
      </footer>
    </article>
  );
}
