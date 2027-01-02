import type { RoomMemberDto, UpsertRoomMemberDto } from '@application/dtos/RoomDtos';
import { toRoomMemberDto } from '@application/dtos/RoomDtos';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import {
  DomainValidationError,
  ForbiddenRoomAccessError,
  RoomNotFoundError,
} from '@domain/errors/DomainError';
import { canChangeMemberRole, canManageMembers } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export class UpsertRoomMemberUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(
    user: AuthenticatedUser,
    slug: string,
    input: UpsertRoomMemberDto,
  ): Promise<RoomMemberDto> {
    const room = await this.roomRepository.findBySlugWithMembers(slug);
    if (!room) {
      throw new RoomNotFoundError(slug);
    }

    if (!canManageMembers(room, user)) {
      throw new ForbiddenRoomAccessError('Only room admins can manage room members');
    }

    const externalUserId = input.externalUserId.trim();
    if (externalUserId.length === 0) {
      throw new DomainValidationError('externalUserId cannot be empty');
    }

    if (!canChangeMemberRole(room.members, externalUserId, input.role)) {
      throw new DomainValidationError(
        'Cannot demote the last admin of the room',
        'LAST_ADMIN_PROTECTED',
      );
    }

    const member = await this.roomRepository.upsertMember(room.id, externalUserId, input.role);
    return toRoomMemberDto(member);
  }
}
