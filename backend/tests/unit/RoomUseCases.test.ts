import { describe, expect, it } from 'vitest';
import { CreateRoomUseCase } from '@application/useCases/rooms/CreateRoomUseCase';
import { DeleteRoomUseCase } from '@application/useCases/rooms/DeleteRoomUseCase';
import { GetRoomUseCase } from '@application/useCases/rooms/GetRoomUseCase';
import { ListAccessibleRoomsUseCase } from '@application/useCases/rooms/ListAccessibleRoomsUseCase';
import { UpdateRoomUseCase } from '@application/useCases/rooms/UpdateRoomUseCase';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import {
  DomainValidationError,
  ForbiddenRoomAccessError,
  RoomNotFoundError,
  RoomSlugConflictError,
} from '@domain/errors/DomainError';
import { RoomPortStub } from '../helpers/roomPortStub';

const mentorUser: AuthenticatedUser = {
  userId: 'u-mentor',
  displayName: 'Mentor User',
  roles: ['mentor'],
};

const frontendUser: AuthenticatedUser = {
  userId: 'u-fe',
  displayName: 'Frontend User',
  roles: ['frontend'],
};

const globalAdmin: AuthenticatedUser = {
  userId: 'u-admin',
  displayName: 'Global Admin',
  roles: ['admin'],
};

function setupUseCases() {
  const repo = new RoomPortStub();
  return {
    repo,
    list: new ListAccessibleRoomsUseCase(repo),
    get: new GetRoomUseCase(repo),
    create: new CreateRoomUseCase(repo),
    update: new UpdateRoomUseCase(repo),
    remove: new DeleteRoomUseCase(repo),
  };
}

describe('Room CRUD use cases', () => {
  it('creates public and private rooms, auto-slugifies Turkish names, and adds creator as admin', async () => {
    const { create, get } = setupUseCases();

    const created = await create.execute(mentorUser, {
      name: 'Mimari İnceleme',
      type: 'voice_video',
      visibility: 'private',
      allowedRoles: ['Mentor', 'ADMIN', 'mentor'],
    });

    expect(created.slug).toBe('mimari-inceleme');
    expect(created.allowedRoles).toEqual(['mentor', 'admin']);
    expect(created.memberCount).toBe(1);

    const detail = await get.execute(mentorUser, 'mimari-inceleme');
    expect(detail.members[0]?.externalUserId).toBe('u-mentor');
    expect(detail.members[0]?.role).toBe('admin');
  });

  it('rejects duplicate slug, invalid name/slug, empty private roles, and self-P2P', async () => {
    const { create } = setupUseCases();

    await create.execute(mentorUser, {
      name: 'General',
      type: 'text',
      visibility: 'public',
    });

    await expect(
      create.execute(mentorUser, { name: 'General', type: 'text', visibility: 'public' }),
    ).rejects.toBeInstanceOf(RoomSlugConflictError);

    await expect(
      create.execute(mentorUser, { name: 'a', type: 'text', visibility: 'public' }),
    ).rejects.toBeInstanceOf(DomainValidationError);

    await expect(
      create.execute(mentorUser, {
        name: 'Secret',
        type: 'text',
        visibility: 'private',
        allowedRoles: [],
      }),
    ).rejects.toBeInstanceOf(DomainValidationError);

    await expect(
      create.execute(mentorUser, {
        name: 'Self Call',
        type: 'p2p',
        visibility: 'private',
        peerUserId: mentorUser.userId,
      }),
    ).rejects.toBeInstanceOf(DomainValidationError);
  });

  it('creates deterministic P2P rooms adding both participants atomically', async () => {
    const { create, get } = setupUseCases();

    const p2p = await create.execute(mentorUser, {
      name: 'Direct Call',
      type: 'p2p',
      visibility: 'public',
      peerUserId: frontendUser.userId,
    });

    expect(p2p.visibility).toBe('private');
    expect(p2p.slug.startsWith('p2p-')).toBe(true);
    expect(p2p.memberCount).toBe(2);

    const peerView = await get.execute(frontendUser, p2p.slug);
    expect(peerView.members.map((m) => m.externalUserId).sort()).toEqual([
      'u-fe',
      'u-mentor',
    ]);
  });

  it('filters inaccessible private rooms from list and returns 403/404 on get/update/delete', async () => {
    const { create, list, get, update, remove } = setupUseCases();

    await create.execute(mentorUser, {
      name: 'Public Stage',
      type: 'voice_video',
      visibility: 'public',
    });
    await create.execute(mentorUser, {
      name: 'Mentor Lounge',
      type: 'text',
      visibility: 'private',
      allowedRoles: ['mentor'],
    });

    const feRooms = await list.execute(frontendUser);
    expect(feRooms.map((r) => r.slug)).toEqual(['public-stage']);

    const privateOnlyAdmin = await list.execute(globalAdmin, 'private');
    expect(privateOnlyAdmin.map((r) => r.slug)).toEqual(['mentor-lounge']);

    await expect(get.execute(frontendUser, 'mentor-lounge')).rejects.toBeInstanceOf(
      ForbiddenRoomAccessError,
    );
    await expect(get.execute(frontendUser, 'missing')).rejects.toBeInstanceOf(
      RoomNotFoundError,
    );

    await expect(
      update.execute(frontendUser, 'mentor-lounge', { isLocked: true }),
    ).rejects.toBeInstanceOf(ForbiddenRoomAccessError);

    await expect(
      update.execute(mentorUser, 'mentor-lounge', { allowedRoles: [] }),
    ).rejects.toBeInstanceOf(DomainValidationError);

    const updated = await update.execute(mentorUser, 'mentor-lounge', {
      name: 'Senior Mentors',
      isLocked: true,
    });
    expect(updated.name).toBe('Senior Mentors');
    expect(updated.isLocked).toBe(true);

    await expect(remove.execute(frontendUser, 'mentor-lounge')).rejects.toBeInstanceOf(
      ForbiddenRoomAccessError,
    );
    const deleted = await remove.execute(mentorUser, 'mentor-lounge');
    expect(deleted).toEqual({ deletedSlug: 'mentor-lounge' });
  });
});
