import type { Room } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';

export const AVAILABLE_RBAC_ROLES = ['admin', 'mentor', 'frontend', 'devops'] as const;

export type RbacRoleId = (typeof AVAILABLE_RBAC_ROLES)[number];

export function toggleAllowedRole(current: readonly string[], role: string): string[] {
  if (current.includes(role)) {
    return current.filter((item) => item !== role);
  }
  return [...current, role];
}

function countAdmins(members: readonly RoomMember[]): number {
  return members.filter((member) => member.role === 'admin').length;
}

export function canRemoveRoomMember(
  members: readonly RoomMember[],
  targetMemberId: string,
): boolean {
  const target = members.find((member) => member.id === targetMemberId);
  if (!target) {
    return false;
  }
  if (target.role !== 'admin') {
    return true;
  }
  return countAdmins(members) > 1;
}

export function canChangeMemberRole(
  members: readonly RoomMember[],
  targetMemberId: string,
  nextRole: RoomMemberRole,
): boolean {
  const target = members.find((member) => member.id === targetMemberId);
  if (!target) {
    return false;
  }
  if (target.role !== 'admin' || nextRole === 'admin') {
    return true;
  }
  return countAdmins(members) > 1;
}

export function canAccessPrivateRoom(
  room: Pick<Room, 'visibility' | 'allowedRoles' | 'isRestricted'>,
  userRoles: readonly string[],
): boolean {
  if (room.visibility === 'public') {
    return true;
  }
  if (room.isRestricted === true) {
    return false;
  }
  if (room.allowedRoles === undefined) {
    return true;
  }

  const normalizedUserRoles = new Set(userRoles.map((role) => role.trim().toLowerCase()));
  return room.allowedRoles.some((role) =>
    normalizedUserRoles.has(role.trim().toLowerCase()),
  );
}
