import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import type { RoomWithMembers } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';

const GLOBAL_ADMIN_ROLE = 'admin';

export function normalizeAllowedRoles(roles: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const role of roles) {
    const clean = role.trim().toLowerCase();
    if (clean.length > 0 && !seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
  }

  return normalized;
}

export function isGlobalAdmin(user: AuthenticatedUser): boolean {
  return user.roles.some((role) => role.trim().toLowerCase() === GLOBAL_ADMIN_ROLE);
}

export function hasMatchingRole(
  userRoles: readonly string[],
  allowedRoles: readonly string[],
): boolean {
  if (allowedRoles.length === 0) {
    return false;
  }

  const normalizedUserRoles = new Set(normalizeAllowedRoles(userRoles));
  return allowedRoles.some((role) => normalizedUserRoles.has(role.trim().toLowerCase()));
}

function findMember(
  members: readonly RoomMember[],
  userId: string,
): RoomMember | undefined {
  return members.find((member) => member.externalUserId === userId);
}

function countAdmins(members: readonly RoomMember[]): number {
  return members.filter((member) => member.role === 'admin').length;
}

export function canAccessRoom(
  room: Pick<RoomWithMembers, 'visibility' | 'allowedRoles' | 'members'>,
  user: AuthenticatedUser,
): boolean {
  if (room.visibility === 'public' || isGlobalAdmin(user)) {
    return true;
  }

  if (findMember(room.members, user.userId) !== undefined) {
    return true;
  }

  return hasMatchingRole(user.roles, room.allowedRoles);
}

export function canManageRoom(
  room: Pick<RoomWithMembers, 'members'>,
  user: AuthenticatedUser,
): boolean {
  if (isGlobalAdmin(user)) {
    return true;
  }

  const member = findMember(room.members, user.userId);
  return member?.role === 'admin' || member?.role === 'moderator';
}

export function canDeleteRoom(
  room: Pick<RoomWithMembers, 'members'>,
  user: AuthenticatedUser,
): boolean {
  if (isGlobalAdmin(user)) {
    return true;
  }

  return findMember(room.members, user.userId)?.role === 'admin';
}

export function canManageMembers(
  room: Pick<RoomWithMembers, 'members'>,
  user: AuthenticatedUser,
): boolean {
  return canDeleteRoom(room, user);
}

export function canChangeMemberRole(
  members: readonly RoomMember[],
  targetUserId: string,
  nextRole: RoomMemberRole,
): boolean {
  const target = findMember(members, targetUserId);
  if (!target) {
    return true;
  }

  if (target.role !== 'admin' || nextRole === 'admin') {
    return true;
  }

  return countAdmins(members) > 1;
}

export function canRemoveRoomMember(
  members: readonly RoomMember[],
  targetUserId: string,
): boolean {
  const target = findMember(members, targetUserId);
  if (!target) {
    return false;
  }

  if (target.role !== 'admin') {
    return true;
  }

  return countAdmins(members) > 1;
}
