import type { RoomResponseDto, UpdateRoomDto } from '@application/dtos/RoomDtos';
import { toRoomResponseDto } from '@application/dtos/RoomDtos';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import {
  DomainValidationError,
  ForbiddenRoomAccessError,
  RoomNotFoundError,
} from '@domain/errors/DomainError';
import { canManageRoom, normalizeAllowedRoles } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';

export class UpdateRoomUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(
    user: AuthenticatedUser,
    slug: string,
    input: UpdateRoomDto,
  ): Promise<RoomResponseDto> {
    const existing = await this.roomRepository.findBySlugWithMembers(slug);
    if (!existing) {
      throw new RoomNotFoundError(slug);
    }

    if (!canManageRoom(existing, user)) {
      throw new ForbiddenRoomAccessError('You do not have permission to update this room');
    }

    const nextVisibility = input.visibility ?? existing.visibility;
    const nextAllowedRoles =
      input.allowedRoles !== undefined
        ? normalizeAllowedRoles(input.allowedRoles)
        : existing.allowedRoles;

    if (
      nextVisibility === 'private' &&
      existing.type !== 'p2p' &&
      nextAllowedRoles.length === 0
    ) {
      throw new DomainValidationError(
        'Private rooms must specify at least one allowed role',
      );
    }

    const trimmedName = input.name?.trim();
    if (trimmedName !== undefined && (trimmedName.length < 2 || trimmedName.length > 80)) {
      throw new DomainValidationError('Room name must be between 2 and 80 characters');
    }

    const updated = await this.roomRepository.updateBySlug(slug, {
      name: trimmedName,
      visibility: input.visibility,
      allowedRoles: nextVisibility === 'public' ? [] : nextAllowedRoles,
      isLocked: input.isLocked,
    });

    if (!updated) {
      throw new RoomNotFoundError(slug);
    }

    return toRoomResponseDto(updated, existing.members.length);
  }
}
