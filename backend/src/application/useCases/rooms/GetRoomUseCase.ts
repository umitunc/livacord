import type { RoomMemberDto, RoomResponseDto } from '@application/dtos/RoomDtos';
import { toRoomWithMembersDto } from '@application/dtos/RoomDtos';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import { ForbiddenRoomAccessError, RoomNotFoundError } from '@domain/errors/DomainError';
import { canAccessRoom } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export interface GetRoomResult {
  readonly room: RoomResponseDto;
  readonly members: RoomMemberDto[];
}

export class GetRoomUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(user: AuthenticatedUser, slug: string): Promise<GetRoomResult> {
    const room = await this.roomRepository.findBySlugWithMembers(slug);
    if (!room) {
      throw new RoomNotFoundError(slug);
    }

    if (!canAccessRoom(room, user)) {
      throw new ForbiddenRoomAccessError();
    }

    return toRoomWithMembersDto(room);
  }
}
