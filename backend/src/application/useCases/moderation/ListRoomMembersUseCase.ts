import type { RoomMemberDto } from '@application/dtos/RoomDtos';
import { toRoomMemberDto } from '@application/dtos/RoomDtos';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import { ForbiddenRoomAccessError, RoomNotFoundError } from '@domain/errors/DomainError';
import { canAccessRoom } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export class ListRoomMembersUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(user: AuthenticatedUser, slug: string): Promise<RoomMemberDto[]> {
    const room = await this.roomRepository.findBySlugWithMembers(slug);
    if (!room) {
      throw new RoomNotFoundError(slug);
    }

    if (!canAccessRoom(room, user)) {
      throw new ForbiddenRoomAccessError();
    }

    return room.members.map(toRoomMemberDto);
  }
}
