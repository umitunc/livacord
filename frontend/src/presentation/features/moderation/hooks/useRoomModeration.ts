import { useCallback, useState } from 'react';
import { useToast } from 'truncgil-uxigl/core';
import type { Participant } from '@domain/entities/Participant';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface RoomModerationState {
  readonly applyToParticipants: (
    roomId: string | null,
    participants: readonly Participant[],
  ) => readonly Participant[];
  readonly isRoomLocked: (roomId: string | null) => boolean;
  readonly toggleMuteParticipant: (roomId: string | null, participant: Participant) => void;
  readonly disableParticipantCamera: (roomId: string | null, participant: Participant) => void;
  readonly removeParticipant: (roomId: string | null, participant: Participant) => void;
  readonly toggleLockRoom: (roomId: string | null) => void;
}

function buildKey(roomId: string, participantId: string): string {
  return `${roomId}:${participantId}`;
}

export function useRoomModeration(): RoomModerationState {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [mutedOverrides, setMutedOverrides] = useState<Readonly<Record<string, boolean>>>({});
  const [cameraDisabled, setCameraDisabled] = useState<Readonly<Record<string, boolean>>>({});
  const [removedMap, setRemovedMap] = useState<Readonly<Record<string, boolean>>>({});
  const [lockedRooms, setLockedRooms] = useState<Readonly<Record<string, boolean>>>({});

  const applyToParticipants = useCallback(
    (roomId: string | null, participants: readonly Participant[]): readonly Participant[] => {
      if (!roomId) {
        return participants;
      }

      const result: Participant[] = [];
      for (const participant of participants) {
        const key = buildKey(roomId, participant.id);
        if (removedMap[key]) {
          continue;
        }
        const isMuted = mutedOverrides[key] ?? participant.isMuted;
        const hasVideo = cameraDisabled[key] ? false : participant.hasVideo;
        result.push({
          ...participant,
          isMuted,
          isSpeaking: isMuted ? false : participant.isSpeaking,
          hasVideo,
        });
      }
      return result;
    },
    [cameraDisabled, mutedOverrides, removedMap],
  );

  const isRoomLocked = useCallback(
    (roomId: string | null): boolean => (roomId ? Boolean(lockedRooms[roomId]) : false),
    [lockedRooms],
  );

  const toggleMuteParticipant = useCallback(
    (roomId: string | null, participant: Participant) => {
      if (!roomId) {
        return;
      }
      const nextMuted = !participant.isMuted;
      const key = buildKey(roomId, participant.id);
      setMutedOverrides((prev) => ({ ...prev, [key]: nextMuted }));
      notify({
        title: nextMuted ? t('moderation.toast.mutedTitle') : t('moderation.toast.unmutedTitle'),
        description: nextMuted
          ? t('moderation.toast.mutedMessage', { name: participant.displayName })
          : t('moderation.toast.unmutedMessage', { name: participant.displayName }),
        tone: 'info',
      });
    },
    [notify, t],
  );

  const disableParticipantCamera = useCallback(
    (roomId: string | null, participant: Participant) => {
      if (!roomId) {
        return;
      }
      const key = buildKey(roomId, participant.id);
      setCameraDisabled((prev) => ({ ...prev, [key]: true }));
      notify({
        title: t('moderation.toast.cameraOffTitle'),
        description: t('moderation.toast.cameraOffMessage', { name: participant.displayName }),
        tone: 'info',
      });
    },
    [notify, t],
  );

  const removeParticipant = useCallback(
    (roomId: string | null, participant: Participant) => {
      if (!roomId) {
        return;
      }
      const key = buildKey(roomId, participant.id);
      setRemovedMap((prev) => ({ ...prev, [key]: true }));
      notify({
        title: t('moderation.toast.removedTitle'),
        description: t('moderation.toast.removedMessage', { name: participant.displayName }),
        tone: 'warning',
      });
    },
    [notify, t],
  );

  const toggleLockRoom = useCallback(
    (roomId: string | null) => {
      if (!roomId) {
        return;
      }
      const nextLocked = !lockedRooms[roomId];
      setLockedRooms((prev) => ({ ...prev, [roomId]: nextLocked }));
      notify({
        title: nextLocked ? t('moderation.toast.lockedTitle') : t('moderation.toast.unlockedTitle'),
        description: nextLocked
          ? t('moderation.toast.lockedMessage')
          : t('moderation.toast.unlockedMessage'),
        tone: nextLocked ? 'warning' : 'success',
      });
    },
    [lockedRooms, notify, t],
  );

  return {
    applyToParticipants,
    isRoomLocked,
    toggleMuteParticipant,
    disableParticipantCamera,
    removeParticipant,
    toggleLockRoom,
  };
}
