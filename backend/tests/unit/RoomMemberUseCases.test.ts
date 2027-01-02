import { describe, expect, it } from 'vitest';
import { ListRoomMembersUseCase } from '@application/useCases/moderation/ListRoomMembersUseCase';
import { RemoveRoomMemberUseCase } from '@application/useCases/moderation/RemoveRoomMemberUseCase';
import { UpsertRoomMemberUseCase } from '@application/useCases/moderation/UpsertRoomMemberUseCase';
import { CreateRoomUseCase } from '@application/useCases/rooms/CreateRoomUseCase';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import {
  DomainValidationError,
  ForbiddenRoomAccessError,
  MemberNotFoundError,
  RoomNotFoundError,
} from '@domain/errors/DomainError';
import { RoomPortStub } from '../helpers/roomPortStub';

const adminUser: AuthenticatedUser = {
  userId: 'u-admin',
  displayName: 'Admin User',
  roles: ['mentor'],
};

const outsiderUser: AuthenticatedUser = {
  userId: 'u-outsider',
  displayName: 'Outsider',
  roles: ['frontend'],
};

function setup() {
  const repo = new RoomPortStub();
  return {
    createRoom: new CreateRoomUseCase(repo),
    listMembers: new ListRoomMembersUseCase(repo),
    upsertMember: new UpsertRoomMemberUseCase(repo),
    removeMember: new RemoveRoomMemberUseCase(repo),
  };
}

describe('Room member CRUD use cases', () => {
  it('lists, adds, updates roles, and removes members while enforcing RBAC', async () => {
    const { createRoom, listMembers, upsertMember, removeMember } = setup();

    await createRoom.execute(adminUser, {
      name: 'Board Room',
      type: 'text',
      visibility: 'private',
      allowedRoles: ['mentor'],
    });

    await expect(listMembers.execute(outsiderUser, 'board-room')).rejects.toBeInstanceOf(
      ForbiddenRoomAccessError,
    );
    await expect(listMembers.execute(adminUser, 'missing')).rejects.toBeInstanceOf(
      RoomNotFoundError,
    );

    const added = await upsertMember.execute(adminUser, 'board-room', {
      externalUserId: 'u-new',
      role: 'moderator',
    });
    expect(added.role).toBe('moderator');

    const promoted = await upsertMember.execute(adminUser, 'board-room', {
      externalUserId: 'u-new',
      role: 'admin',
    });
    expect(promoted.role).toBe('admin');

    const list = await listMembers.execute(adminUser, 'board-room');
    expect(list).toHaveLength(2);

    const removed = await removeMember.execute(adminUser, 'board-room', adminUser.userId);
    expect(removed).toEqual({ removedUserId: adminUser.userId });
  });

  it('enforces non-leaking removal check order and last-admin protection', async () => {
    const { createRoom, upsertMember, removeMember } = setup();

    await createRoom.execute(adminUser, {
      name: 'Core Ops',
      type: 'voice_video',
      visibility: 'private',
      allowedRoles: ['devops'],
    });

    await expect(
      removeMember.execute(outsiderUser, 'missing-room', 'ghost'),
    ).rejects.toBeInstanceOf(RoomNotFoundError);

    // Must return 403 BEFORE revealing whether target user exists in the room
    await expect(
      removeMember.execute(outsiderUser, 'core-ops', 'nonexistent-user'),
    ).rejects.toBeInstanceOf(ForbiddenRoomAccessError);

    await expect(
      removeMember.execute(adminUser, 'core-ops', 'nonexistent-user'),
    ).rejects.toBeInstanceOf(MemberNotFoundError);

    await expect(
      upsertMember.execute(adminUser, 'core-ops', {
        externalUserId: adminUser.userId,
        role: 'member',
      }),
    ).rejects.toMatchObject({ code: 'LAST_ADMIN_PROTECTED' });

    await expect(
      removeMember.execute(adminUser, 'core-ops', adminUser.userId),
    ).rejects.toBeInstanceOf(DomainValidationError);
  });
});
