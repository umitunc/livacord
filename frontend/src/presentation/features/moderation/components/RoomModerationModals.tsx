import { useCallback } from 'react';
import type { Room } from '@domain/entities/Room';
import type { CreateRoomInput, RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import { CreateRoomModal } from './CreateRoomModal';
import { RoomMembersModal } from './RoomMembersModal';

export interface RoomModerationModalsProps {
  readonly activeRoom?: Room;
  readonly roomLabel?: string;
  readonly members: readonly RoomMember[];
  readonly isCreateRoomOpen: boolean;
  readonly isMembersModalOpen: boolean;
  readonly onCloseCreateRoom: () => void;
  readonly onCloseMembersModal: () => void;
  readonly onCreateRoom: (input: CreateRoomInput) => void;
  readonly onAddMember: (roomId: string, name: string, email: string, role: RoomMemberRole) => void;
  readonly onChangeMemberRole: (roomId: string, memberId: string, nextRole: RoomMemberRole) => void;
  readonly onRemoveMember: (roomId: string, memberId: string) => void;
}

export function RoomModerationModals({
  activeRoom,
  roomLabel,
  members,
  isCreateRoomOpen,
  isMembersModalOpen,
  onCloseCreateRoom,
  onCloseMembersModal,
  onCreateRoom,
  onAddMember,
  onChangeMemberRole,
  onRemoveMember,
}: RoomModerationModalsProps) {
  const activeRoomId = activeRoom?.id;

  const handleAdd = useCallback(
    (name: string, email: string, role: RoomMemberRole) => {
      if (activeRoomId) {
        onAddMember(activeRoomId, name, email, role);
      }
    },
    [activeRoomId, onAddMember],
  );

  const handleChangeRole = useCallback(
    (memberId: string, nextRole: RoomMemberRole) => {
      if (activeRoomId) {
        onChangeMemberRole(activeRoomId, memberId, nextRole);
      }
    },
    [activeRoomId, onChangeMemberRole],
  );

  const handleRemove = useCallback(
    (memberId: string) => {
      if (activeRoomId) {
        onRemoveMember(activeRoomId, memberId);
      }
    },
    [activeRoomId, onRemoveMember],
  );

  return (
    <>
      <CreateRoomModal
        open={isCreateRoomOpen}
        onClose={onCloseCreateRoom}
        onCreateRoom={onCreateRoom}
      />
      <RoomMembersModal
        open={isMembersModalOpen && Boolean(activeRoom)}
        roomName={roomLabel ?? ''}
        isPrivate={activeRoom?.visibility === 'private'}
        allowedRoles={activeRoom?.allowedRoles}
        members={members}
        onClose={onCloseMembersModal}
        onAddMember={handleAdd}
        onChangeRole={handleChangeRole}
        onRemoveMember={handleRemove}
      />
    </>
  );
}
