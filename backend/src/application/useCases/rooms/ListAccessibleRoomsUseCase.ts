import type { RoomResponseDto } from '@application/dtos/RoomDtos';
import { toRoomResponseDto } from '@application/dtos/RoomDtos';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import type { RoomVisibility } from '@domain/entities/Room';
import { canAccessRoom } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export class ListAccessibleRoomsUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(
    user: AuthenticatedUser,
    visibility?: RoomVisibility,
  ): Promise<RoomResponseDto[]> {
    const rooms = await this.roomRepository.findAllWithMembers(visibility);
    return rooms
      .filter((room) => canAccessRoom(room, user))
      .map((room) => toRoomResponseDto(room, room.members.length));
  }
}
