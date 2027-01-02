import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import { ForbiddenRoomAccessError, RoomNotFoundError } from '@domain/errors/DomainError';
import { canDeleteRoom } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export interface DeleteRoomResult {
  readonly deletedSlug: string;
}

export class DeleteRoomUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(user: AuthenticatedUser, slug: string): Promise<DeleteRoomResult> {
    const existing = await this.roomRepository.findBySlugWithMembers(slug);
    if (!existing) {
      throw new RoomNotFoundError(slug);
    }

    if (!canDeleteRoom(existing, user)) {
      throw new ForbiddenRoomAccessError('Only room admins can delete this room');
    }

    const deleted = await this.roomRepository.deleteBySlug(slug);
    if (!deleted) {
      throw new RoomNotFoundError(slug);
    }

    return { deletedSlug: slug };
  }
}
