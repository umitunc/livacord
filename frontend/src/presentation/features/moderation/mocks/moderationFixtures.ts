import type { Participant } from '@domain/entities/Participant';
import type { Room } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import { workspaceFixtures } from '@presentation/features/workspace/mocks/workspaceFixtures';

/**
 * Current demo user's RBAC roles.
 * Allows accessing rooms granted to `frontend` while triggering HTTP 403
 * on restricted admin-only rooms (e.g. `board-room`).
 */
export const CURRENT_USER_MOCK_ROLES: readonly string[] = ['frontend'];

const MODERATOR_IDS = new Set<string>(['ahmet-yilmaz']);

function toMockEmail(participantId: string): string {
  return `${participantId}@livacord.dev`;
}

function resolveInitialRole(participant: Participant, isOnlyMember: boolean): RoomMemberRole {
  if (participant.isAdmin || isOnlyMember) {
    return 'admin';
  }
  if (MODERATOR_IDS.has(participant.id)) {
    return 'moderator';
  }
  return 'member';
}

function toRoomMember(participant: Participant, isOnlyMember: boolean): RoomMember {
  return {
    id: participant.id,
    displayName: participant.displayName,
    email: toMockEmail(participant.id),
    role: resolveInitialRole(participant, isOnlyMember),
    presence: participant.presence,
  };
}

export function createLocalAdminMember(): RoomMember {
  const { localUser } = workspaceFixtures;
  return {
    id: localUser.id,
    displayName: localUser.displayName,
    email: toMockEmail(localUser.id),
    role: 'admin',
    presence: localUser.presence,
  };
}

export function buildInitialModerationRooms(): Room[] {
  return workspaceFixtures.rooms.map((room) => {
    if (room.id === 'architecture-review') {
      return { ...room, allowedRoles: ['admin', 'mentor', 'frontend'] };
    }
    if (room.id === 'board-room') {
      return { ...room, allowedRoles: ['admin'], isRestricted: true };
    }
    return { ...room };
  });
}

export function buildInitialMembersByRoom(): Record<string, RoomMember[]> {
  const result: Record<string, RoomMember[]> = {};

  for (const room of workspaceFixtures.rooms) {
    const participants = workspaceFixtures.participantsByRoom[room.id] ?? [];
    const mapped = participants.map((participant) =>
      toRoomMember(participant, participants.length === 1),
    );

    if (!mapped.some((member) => member.role === 'admin')) {
      mapped.unshift(createLocalAdminMember());
    }

    result[room.id] = mapped;
  }

  return result;
}
