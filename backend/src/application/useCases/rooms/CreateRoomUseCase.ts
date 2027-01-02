import type { CreateRoomDto, RoomResponseDto } from '@application/dtos/RoomDtos';
import { toRoomResponseDto } from '@application/dtos/RoomDtos';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import { DomainValidationError, RoomSlugConflictError } from '@domain/errors/DomainError';
import { normalizeAllowedRoles } from '@domain/policies/RoomAccessPolicy';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';
import {
  buildDeterministicP2PSlug,
  isValidRoomSlug,
  normalizeRoomSlug,
} from '@domain/valueObjects/RoomSlug';

export class CreateRoomUseCase {
  constructor(private readonly roomRepository: RoomRepositoryPort) {}

  async execute(user: AuthenticatedUser, input: CreateRoomDto): Promise<RoomResponseDto> {
    const name = input.name.trim();
    if (name.length < 2 || name.length > 80) {
      throw new DomainValidationError('Room name must be between 2 and 80 characters');
    }

    const isP2p = input.type === 'p2p';
    const peerUserId = input.peerUserId?.trim();

    if (isP2p && peerUserId && peerUserId === user.userId) {
      throw new DomainValidationError('Cannot create a P2P room with yourself');
    }

    const slug = this.resolveSlug(input, name, user.userId, peerUserId);
    const normalizedRoles =
      input.visibility === 'private' ? normalizeAllowedRoles(input.allowedRoles ?? []) : [];

    if (input.visibility === 'private' && !isP2p && normalizedRoles.length === 0) {
      throw new DomainValidationError(
        'Private rooms must specify at least one allowed role',
      );
    }

    const existing = await this.roomRepository.findBySlugWithMembers(slug);
    if (existing) {
      throw new RoomSlugConflictError(slug);
    }

    const created = await this.roomRepository.createWithCreator({
      slug,
      name,
      type: input.type,
      visibility: isP2p ? 'private' : input.visibility,
      allowedRoles: isP2p ? [] : normalizedRoles,
      createdBy: user.userId,
      initialMemberRole: 'admin',
      initialPeerUserId: isP2p ? peerUserId : undefined,
    });

    return toRoomResponseDto(created, created.members.length);
  }

  private resolveSlug(
    input: CreateRoomDto,
    name: string,
    creatorId: string,
    peerUserId?: string,
  ): string {
    if (input.type === 'p2p' && peerUserId && !input.slug) {
      return buildDeterministicP2PSlug(creatorId, peerUserId);
    }

    const candidate = normalizeRoomSlug(input.slug ?? name);
    if (!isValidRoomSlug(candidate)) {
      throw new DomainValidationError('Room slug must contain 2-64 lowercase alphanumeric or hyphen characters');
    }
    return candidate;
  }
}
