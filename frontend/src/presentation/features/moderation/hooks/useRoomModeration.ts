import { useCallback, useState } from 'react';
import { useToast } from 'truncgil-uxigl/core';
import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import type { Room } from '@domain/entities/Room';
import type { CreateRoomInput, RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import {
  canAccessPrivateRoom,
  canChangeMemberRole,
  canRemoveRoomMember,
} from '@domain/utils/rbacRoomPolicy';
import {
  mapCreateRoomTypeToKind,
  normalizeRoomName,
} from '@domain/utils/validateCreateRoomInput';
import { useTranslation } from '@presentation/hooks/useTranslation';
import {
  buildInitialMembersByRoom,
  buildInitialModerationRooms,
  createLocalAdminMember,
  CURRENT_USER_MOCK_ROLES,
} from '../mocks/moderationFixtures';

const MEMBER_ROLE_KEYS: Record<RoomMemberRole, TranslationKey> = {
  admin: 'moderation.memberRoles.admin',
  moderator: 'moderation.memberRoles.moderator',
  member: 'moderation.memberRoles.member',
};

function createUniqueRoomId(name: string, existing: readonly Room[]): string {
  const baseSlug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'room';
  const existingIds = new Set(existing.map((room) => room.id));
  if (!existingIds.has(baseSlug)) {
    return baseSlug;
  }
  let suffix = 2;
  while (existingIds.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

export function useRoomModeration() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [rooms, setRooms] = useState<Room[]>(buildInitialModerationRooms);
  const [membersByRoom, setMembersByRoom] = useState<Record<string, RoomMember[]>>(
    buildInitialMembersByRoom,
  );
  const [isCreateRoomOpen, setCreateRoomOpen] = useState(false);
  const [isMembersModalOpen, setMembersModalOpen] = useState(false);

  const openCreateRoom = useCallback(() => setCreateRoomOpen(true), []);
  const closeCreateRoom = useCallback(() => setCreateRoomOpen(false), []);
  const openMembersModal = useCallback(() => setMembersModalOpen(true), []);
  const closeMembersModal = useCallback(() => setMembersModalOpen(false), []);

  const getRoomMembers = useCallback(
    (roomId: string | null): readonly RoomMember[] =>
      roomId ? (membersByRoom[roomId] ?? []) : [],
    [membersByRoom],
  );

  const handleCreateRoom = useCallback(
    (input: CreateRoomInput): Room => {
      const normalizedName = normalizeRoomName(input.name);
      const id = createUniqueRoomId(normalizedName, rooms);
      const newRoom: Room = {
        id,
        kind: mapCreateRoomTypeToKind(input.type),
        visibility: input.visibility,
        allowedRoles: input.visibility === 'private' ? [...input.allowedRoles] : undefined,
        customName: normalizedName,
        isRestricted: false,
      };

      setRooms((prev) => [...prev, newRoom]);
      setMembersByRoom((prev) => ({ ...prev, [id]: [createLocalAdminMember()] }));
      setCreateRoomOpen(false);
      notify({
        title: t('moderation.createRoom.toast.createdTitle'),
        description: t('moderation.createRoom.toast.createdMessage', { name: normalizedName }),
        tone: 'success',
      });
      return newRoom;
    },
    [notify, rooms, t],
  );

  const handleAddMember = useCallback(
    (
      roomId: string,
      displayName: string,
      email: string,
      role: RoomMemberRole,
    ): 'added' | 'duplicateEmail' => {
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedName = displayName.trim();
      const current = membersByRoom[roomId] ?? [];
      if (current.some((member) => member.email.toLowerCase() === normalizedEmail)) {
        return 'duplicateEmail';
      }

      const nextMember: RoomMember = {
        id: `member-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        displayName: trimmedName,
        email: normalizedEmail,
        role,
        presence: 'online',
      };
      setMembersByRoom((prev) => ({
        ...prev,
        [roomId]: [...(prev[roomId] ?? []), nextMember],
      }));
      notify({
        title: t('moderation.members.toast.addedTitle'),
        description: t('moderation.members.toast.addedMessage', { name: trimmedName }),
        tone: 'success',
      });
      return 'added';
    },
    [membersByRoom, notify, t],
  );

  const handleChangeMemberRole = useCallback(
    (roomId: string, memberId: string, nextRole: RoomMemberRole): boolean => {
      const current = membersByRoom[roomId] ?? [];
      if (!canChangeMemberRole(current, memberId, nextRole)) {
        notify({
          title: t('moderation.members.lastAdminAlertTitle'),
          description: t('moderation.members.lastAdminDemoteBlocked'),
          tone: 'warning',
        });
        return false;
      }

      const target = current.find((member) => member.id === memberId);
      setMembersByRoom((prev) => ({
        ...prev,
        [roomId]: (prev[roomId] ?? []).map((member) =>
          member.id === memberId ? { ...member, role: nextRole } : member,
        ),
      }));
      if (target) {
        notify({
          title: t('moderation.members.toast.roleUpdatedTitle'),
          description: t('moderation.members.toast.roleUpdatedMessage', {
            name: target.displayName,
            role: t(MEMBER_ROLE_KEYS[nextRole]),
          }),
          tone: 'info',
        });
      }
      return true;
    },
    [membersByRoom, notify, t],
  );

  const handleRemoveMember = useCallback(
    (roomId: string, memberId: string): boolean => {
      const current = membersByRoom[roomId] ?? [];
      if (!canRemoveRoomMember(current, memberId)) {
        notify({
          title: t('moderation.members.lastAdminAlertTitle'),
          description: t('moderation.members.lastAdminRemoveBlocked'),
          tone: 'warning',
        });
        return false;
      }

      const target = current.find((member) => member.id === memberId);
      setMembersByRoom((prev) => ({
        ...prev,
        [roomId]: (prev[roomId] ?? []).filter((member) => member.id !== memberId),
      }));
      if (target) {
        notify({
          title: t('moderation.members.toast.removedTitle'),
          description: t('moderation.members.toast.removedMessage', {
            name: target.displayName,
          }),
          tone: 'info',
        });
      }
      return true;
    },
    [membersByRoom, notify, t],
  );

  const checkRoomAccess = useCallback(
    (room: Room): boolean => canAccessPrivateRoom(room, CURRENT_USER_MOCK_ROLES),
    [],
  );

  return {
    rooms,
    isCreateRoomOpen,
    openCreateRoom,
    closeCreateRoom,
    isMembersModalOpen,
    openMembersModal,
    closeMembersModal,
    getRoomMembers,
    handleCreateRoom,
    handleAddMember,
    handleChangeMemberRole,
    handleRemoveMember,
    checkRoomAccess,
  };
}
