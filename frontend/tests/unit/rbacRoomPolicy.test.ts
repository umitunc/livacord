import { describe, expect, it } from 'vitest';
import type { RoomMember } from '@domain/entities/RoomMember';
import {
  AVAILABLE_RBAC_ROLES,
  canAccessPrivateRoom,
  canChangeMemberRole,
  canRemoveRoomMember,
  toggleAllowedRole,
} from '@domain/utils/rbacRoomPolicy';

const adminOne: RoomMember = {
  id: 'u-admin-1',
  displayName: 'Elif Kaya',
  email: 'elif@livacord.dev',
  role: 'admin',
  presence: 'online',
};

const adminTwo: RoomMember = {
  id: 'u-admin-2',
  displayName: 'Ahmet Yılmaz',
  email: 'ahmet@livacord.dev',
  role: 'admin',
  presence: 'online',
};

const moderatorOne: RoomMember = {
  id: 'u-mod-1',
  displayName: 'Selin Arslan',
  email: 'selin@livacord.dev',
  role: 'moderator',
  presence: 'away',
};

const memberOne: RoomMember = {
  id: 'u-mem-1',
  displayName: 'Can Demir',
  email: 'can@livacord.dev',
  role: 'member',
  presence: 'busy',
};

describe('AVAILABLE_RBAC_ROLES', () => {
  it('exposes the standard RBAC role identifiers', () => {
    expect(AVAILABLE_RBAC_ROLES).toEqual(['admin', 'mentor', 'frontend', 'devops']);
  });
});

describe('toggleAllowedRole', () => {
  it('adds a missing role without mutating the original array', () => {
    const initial = ['admin'];
    const next = toggleAllowedRole(initial, 'mentor');

    expect(next).toEqual(['admin', 'mentor']);
    expect(initial).toEqual(['admin']);
  });

  it('removes an existing role without mutating the original array', () => {
    const initial = ['admin', 'mentor'];
    const next = toggleAllowedRole(initial, 'mentor');

    expect(next).toEqual(['admin']);
    expect(initial).toEqual(['admin', 'mentor']);
  });
});

describe('canRemoveRoomMember', () => {
  it('returns false when target member does not exist', () => {
    expect(canRemoveRoomMember([adminOne, memberOne], 'missing-id')).toBe(false);
  });

  it('allows removing moderators and standard members', () => {
    const members = [adminOne, moderatorOne, memberOne];
    expect(canRemoveRoomMember(members, moderatorOne.id)).toBe(true);
    expect(canRemoveRoomMember(members, memberOne.id)).toBe(true);
  });

  it('blocks removing the last remaining admin', () => {
    expect(canRemoveRoomMember([adminOne, memberOne], adminOne.id)).toBe(false);
  });

  it('allows removing an admin when at least one other admin remains', () => {
    expect(canRemoveRoomMember([adminOne, adminTwo, memberOne], adminOne.id)).toBe(true);
  });
});

describe('canChangeMemberRole', () => {
  it('returns false when target member does not exist', () => {
    expect(canChangeMemberRole([adminOne], 'missing-id', 'member')).toBe(false);
  });

  it('allows promoting members or moderators and keeping the last admin as admin', () => {
    const members = [adminOne, moderatorOne, memberOne];
    expect(canChangeMemberRole(members, memberOne.id, 'moderator')).toBe(true);
    expect(canChangeMemberRole(members, moderatorOne.id, 'admin')).toBe(true);
    expect(canChangeMemberRole(members, adminOne.id, 'admin')).toBe(true);
  });

  it('blocks demoting the last admin to moderator or member', () => {
    const members = [adminOne, memberOne];
    expect(canChangeMemberRole(members, adminOne.id, 'moderator')).toBe(false);
    expect(canChangeMemberRole(members, adminOne.id, 'member')).toBe(false);
  });

  it('allows demoting an admin when another admin remains', () => {
    const members = [adminOne, adminTwo];
    expect(canChangeMemberRole(members, adminOne.id, 'moderator')).toBe(true);
  });
});

describe('canAccessPrivateRoom', () => {
  it('always allows access to public rooms', () => {
    expect(canAccessPrivateRoom({ visibility: 'public', isRestricted: true }, [])).toBe(true);
  });

  it('denies access when private room is explicitly restricted', () => {
    expect(
      canAccessPrivateRoom(
        { visibility: 'private', allowedRoles: ['admin'], isRestricted: true },
        ['admin'],
      ),
    ).toBe(false);
  });

  it('allows access to unrestricted private room without explicit allowedRoles', () => {
    expect(canAccessPrivateRoom({ visibility: 'private' }, [])).toBe(true);
  });

  it('matches allowedRoles case-insensitively and denies when no role intersects', () => {
    const room = { visibility: 'private' as const, allowedRoles: ['Admin', 'mentor'] };

    expect(canAccessPrivateRoom(room, ['MENTOR'])).toBe(true);
    expect(canAccessPrivateRoom(room, [' admin '])).toBe(true);
    expect(canAccessPrivateRoom(room, ['frontend', 'devops'])).toBe(false);
    expect(canAccessPrivateRoom(room, [])).toBe(false);
    expect(
      canAccessPrivateRoom({ visibility: 'private', allowedRoles: [] }, ['admin']),
    ).toBe(false);
  });
});
