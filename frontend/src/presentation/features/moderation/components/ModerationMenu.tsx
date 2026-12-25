import { type KeyboardEvent, useState } from 'react';
import { Lock, Mic, MicOff, MoreVertical, Unlock, UserX, VideoOff } from 'lucide-react';
import { Button, Popover, Tooltip } from 'truncgil-uxigl/core';
import type { Participant } from '@domain/entities/Participant';
import { canLockRoom, canModerateParticipant } from '@domain/utils/canModerate';
import { StatusBadge } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';
import {
  ModerationConfirmModal,
  type PendingModerationConfirmation,
} from './ModerationConfirmModal';

export interface ModerationMenuProps {
  readonly actor: Pick<Participant, 'id' | 'isAdmin'>;
  readonly participant: Participant;
  readonly isRoomLocked: boolean;
  readonly onToggleMute: (participant: Participant) => void;
  readonly onDisableCamera: (participant: Participant) => void;
  readonly onRemoveParticipant: (participant: Participant) => void;
  readonly onToggleLockRoom: () => void;
}

export function ModerationMenu({
  actor,
  participant,
  isRoomLocked,
  onToggleMute,
  onDisableCamera,
  onRemoveParticipant,
  onToggleLockRoom,
}: ModerationMenuProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingModerationConfirmation | null>(null);

  const muteDecision = canModerateParticipant(actor, participant, 'mute');
  const cameraDecision = canModerateParticipant(actor, participant, 'disable-camera');
  const removeDecision = canModerateParticipant(actor, participant, 'remove');
  const allowLock = canLockRoom(actor);

  if (!muteDecision.allowed && !cameraDecision.allowed && !removeDecision.allowed) {
    return null;
  }

  const triggerLabel = t('moderation.menu.openAria', { name: participant.displayName });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) {
      event.stopPropagation();
      setIsOpen(false);
    }
  };

  const handleConfirm = () => {
    if (!pendingConfirm) {
      return;
    }
    if (pendingConfirm.kind === 'remove') {
      onRemoveParticipant(participant);
    } else {
      onToggleLockRoom();
    }
    setPendingConfirm(null);
  };

  const menuContent = (
    <div className="lc-moderation-menu__list" role="menu" aria-label={t('moderation.menu.title')}>
      <div className="lc-moderation-menu__header">
        <StatusBadge
          variant="admin"
          size="xs"
          labelKey="moderation.badge.roomAdmin"
          showIcon={false}
        />
      </div>

      {muteDecision.allowed ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          fullWidth
          role="menuitem"
          className="lc-moderation-menu__item"
          leadingIcon={
            participant.isMuted ? (
              <Mic size={14} aria-hidden="true" />
            ) : (
              <MicOff size={14} aria-hidden="true" />
            )
          }
          onClick={() => {
            onToggleMute(participant);
            setIsOpen(false);
          }}
        >
          {participant.isMuted ? t('moderation.action.unmute') : t('moderation.action.mute')}
        </Button>
      ) : null}

      {cameraDecision.allowed ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          fullWidth
          role="menuitem"
          disabled={!participant.hasVideo}
          className="lc-moderation-menu__item"
          leadingIcon={<VideoOff size={14} aria-hidden="true" />}
          onClick={() => {
            onDisableCamera(participant);
            setIsOpen(false);
          }}
        >
          {t('moderation.action.disableCamera')}
        </Button>
      ) : null}

      {allowLock ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          fullWidth
          role="menuitem"
          className="lc-moderation-menu__item"
          leadingIcon={
            isRoomLocked ? (
              <Unlock size={14} aria-hidden="true" />
            ) : (
              <Lock size={14} aria-hidden="true" />
            )
          }
          onClick={() => {
            setIsOpen(false);
            if (isRoomLocked) {
              onToggleLockRoom();
            } else {
              setPendingConfirm({ kind: 'lock' });
            }
          }}
        >
          {isRoomLocked ? t('moderation.action.unlockRoom') : t('moderation.action.lockRoom')}
        </Button>
      ) : null}

      {removeDecision.allowed ? (
        <>
          <div className="lc-moderation-menu__divider" role="separator" />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            fullWidth
            role="menuitem"
            className="lc-moderation-menu__item lc-moderation-menu__item--danger"
            leadingIcon={<UserX size={14} aria-hidden="true" />}
            onClick={() => {
              setIsOpen(false);
              setPendingConfirm({ kind: 'remove', participantName: participant.displayName });
            }}
          >
            {t('moderation.action.remove')}
          </Button>
        </>
      ) : null}
    </div>
  );

  return (
    <>
      <div className="lc-moderation-menu" onKeyDown={handleKeyDown}>
        <Popover
          trigger={
            <Tooltip content={triggerLabel}>
              <Button
                type="button"
                variant="glass"
                size="xs"
                pill
                iconOnly
                aria-label={triggerLabel}
              >
                <MoreVertical size={13} aria-hidden="true" />
              </Button>
            </Tooltip>
          }
          content={menuContent}
          open={isOpen}
          onOpenChange={setIsOpen}
          placement="bottom-end"
          triggerMode="click"
          variant="elevated"
          size="sm"
          role="menu"
          className="lc-moderation-popover"
          width={236}
        />
      </div>

      <ModerationConfirmModal
        pending={pendingConfirm}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={handleConfirm}
      />
    </>
  );
}
