import { describe, expect, it } from 'vitest';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import {
  canAccessRoom,
  canChangeMemberRole,
  canDeleteRoom,
  canManageMembers,
  canManageRoom,
  canRemoveRoomMember,
  hasMatchingRole,
  isGlobalAdmin,
  normalizeAllowedRoles,
} from '@domain/policies/RoomAccessPolicy';

function makeMember(userId: string, role: RoomMemberRole): RoomMember {
  return {
    id: `m-${userId}`,
    roomId: 'room-1',
    externalUserId: userId,
    role,
    createdAt: new Date('2026-01-01T00:00:00Z'),
  };
}

const globalAdmin: AuthenticatedUser = {
  userId: 'u-global',
  displayName: 'Global Admin',
  roles: ['Admin'],
};

const frontendUser: AuthenticatedUser = {
  userId: 'u-fe',
  displayName: 'Frontend Dev',
  roles: ['frontend'],
};

const roomAdminUser: AuthenticatedUser = {
  userId: 'u-radmin',
  displayName: 'Room Admin',
  roles: ['devops'],
};

const moderatorUser: AuthenticatedUser = {
  userId: 'u-mod',
  displayName: 'Room Mod',
  roles: ['mentor'],
};

const memberUser: AuthenticatedUser = {
  userId: 'u-mem',
  displayName: 'Room Member',
  roles: ['intern'],
};

describe('normalizeAllowedRoles & role helpers', () => {
  it('trims, lowercases, deduplicates, and drops blank roles', () => {
    expect(normalizeAllowedRoles([' Admin ', 'MENTOR', 'admin', '', '   '])).toEqual([
      'admin',
      'mentor',
    ]);
  });

  it('detects global admin case-insensitively', () => {
    expect(isGlobalAdmin(globalAdmin)).toBe(true);
    expect(isGlobalAdmin(frontendUser)).toBe(false);
  });

  it('matches allowed roles case-insensitively and returns false for empty allowed list', () => {
    expect(hasMatchingRole(['FRONTEND'], ['mentor', 'frontend'])).toBe(true);
    expect(hasMatchingRole(['frontend'], ['mentor'])).toBe(false);
    expect(hasMatchingRole(['admin'], [])).toBe(false);
  });
});

describe('canAccessRoom', () => {
  it('allows any authenticated user to read public rooms', () => {
    expect(
      canAccessRoom({ visibility: 'public', allowedRoles: [], members: [] }, frontendUser),
    ).toBe(true);
  });

  it('allows global admin, explicit members, and users with matching roles on private rooms', () => {
    const privateRoom = {
      visibility: 'private' as const,
      allowedRoles: ['mentor'],
      members: [makeMember(memberUser.userId, 'member')],
    };

    expect(canAccessRoom(privateRoom, globalAdmin)).toBe(true);
    expect(canAccessRoom(privateRoom, memberUser)).toBe(true);
    expect(canAccessRoom(privateRoom, moderatorUser)).toBe(true);
    expect(canAccessRoom(privateRoom, frontendUser)).toBe(false);
  });
});

describe('room management & deletion permissions', () => {
  const room = {
    members: [
      makeMember(roomAdminUser.userId, 'admin'),
      makeMember(moderatorUser.userId, 'moderator'),
      makeMember(memberUser.userId, 'member'),
    ],
  };

  it('allows global admin, room admin, and moderator to manage a room', () => {
    expect(canManageRoom(room, globalAdmin)).toBe(true);
    expect(canManageRoom(room, roomAdminUser)).toBe(true);
    expect(canManageRoom(room, moderatorUser)).toBe(true);
    expect(canManageRoom(room, memberUser)).toBe(false);
    expect(canManageRoom(room, frontendUser)).toBe(false);
  });

  it('restricts deletion and member management to global admin or room admin', () => {
    expect(canDeleteRoom(room, globalAdmin)).toBe(true);
    expect(canDeleteRoom(room, roomAdminUser)).toBe(true);
    expect(canDeleteRoom(room, moderatorUser)).toBe(false);
    expect(canDeleteRoom(room, memberUser)).toBe(false);

    expect(canManageMembers(room, globalAdmin)).toBe(true);
    expect(canManageMembers(room, roomAdminUser)).toBe(true);
    expect(canManageMembers(room, moderatorUser)).toBe(false);
  });
});

describe('last-admin protection invariants', () => {
  it('blocks demoting or removing the sole admin', () => {
    const members = [makeMember('a1', 'admin'), makeMember('m1', 'member')];

    expect(canChangeMemberRole(members, 'a1', 'moderator')).toBe(false);
    expect(canChangeMemberRole(members, 'a1', 'member')).toBe(false);
    expect(canChangeMemberRole(members, 'a1', 'admin')).toBe(true);
    expect(canChangeMemberRole(members, 'm1', 'moderator')).toBe(true);
    expect(canChangeMemberRole(members, 'new-user', 'member')).toBe(true);

    expect(canRemoveRoomMember(members, 'a1')).toBe(false);
    expect(canRemoveRoomMember(members, 'm1')).toBe(true);
    expect(canRemoveRoomMember(members, 'missing')).toBe(false);
  });

  it('allows demoting or removing an admin when another admin remains', () => {
    const members = [makeMember('a1', 'admin'), makeMember('a2', 'admin')];

    expect(canChangeMemberRole(members, 'a1', 'moderator')).toBe(true);
    expect(canRemoveRoomMember(members, 'a1')).toBe(true);
  });
});
