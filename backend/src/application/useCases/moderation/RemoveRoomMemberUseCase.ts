import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import {
  DomainValidationError,
  ForbiddenRoomAccessError,
  MemberNotFoundError,
  RoomNotFoundError,
} from '@domain/errors/DomainError';
import { canManageMembers, canRemoveRoomMember } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export interface RemoveRoomMemberResult {
  readonly removedUserId: string;
}

export class RemoveRoomMemberUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(
    user: AuthenticatedUser,
    slug: string,
    targetUserId: string,
  ): Promise<RemoveRoomMemberResult> {
    const room = await this.roomRepository.findBySlugWithMembers(slug);
    if (!room) {
      throw new RoomNotFoundError(slug);
    }

    if (!canManageMembers(room, user)) {
      throw new ForbiddenRoomAccessError('Only room admins can remove room members');
    }

    const targetExists = room.members.some((member) => member.externalUserId === targetUserId);
    if (!targetExists) {
      throw new MemberNotFoundError(targetUserId);
    }

    if (!canRemoveRoomMember(room.members, targetUserId)) {
      throw new DomainValidationError(
        'Cannot remove the last admin of the room',
        'LAST_ADMIN_PROTECTED',
      );
    }

    const removed = await this.roomRepository.removeMember(room.id, targetUserId);
    if (!removed) {
      throw new MemberNotFoundError(targetUserId);
    }

    return { removedUserId: targetUserId };
  }
}
