import { Prisma, type PrismaClient } from '@prisma/client';
import type { Room, RoomVisibility, RoomWithMembers } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import { RoomSlugConflictError } from '@domain/errors/DomainError';
import type {
  CreateRoomRecordInput,
  RoomRepositoryPort,
  UpdateRoomRecordInput,
} from '@domain/ports/RoomRepositoryPort';

function parseAllowedRoles(raw: Prisma.JsonValue): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === 'string');
}

function toDomainMember(record: {
  id: string;
  roomId: string;
  externalUserId: string;
  role: RoomMemberRole;
  createdAt: Date;
}): RoomMember {
  return {
    id: record.id,
    roomId: record.roomId,
    externalUserId: record.externalUserId,
    role: record.role,
    createdAt: record.createdAt,
  };
}

function toDomainRoom(record: {
  id: string;
  slug: string;
  name: string;
  type: Room['type'];
  visibility: Room['visibility'];
  allowedRoles: Prisma.JsonValue;
  isLocked: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}): Room {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    type: record.type,
    visibility: record.visibility,
    allowedRoles: parseAllowedRoles(record.allowedRoles),
    isLocked: record.isLocked,
    createdBy: record.createdBy,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

function isRecordNotFoundError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export class PrismaRoomRepository implements RoomRepositoryPort {
  constructor(private readonly prisma: PrismaClient) {}

  async findAllWithMembers(visibility?: RoomVisibility): Promise<RoomWithMembers[]> {
    const records = await this.prisma.room.findMany({
      where: visibility ? { visibility } : undefined,
      include: { members: true },
      orderBy: { createdAt: 'asc' },
    });

    return records.map((record) => ({
      ...toDomainRoom(record),
      members: record.members.map(toDomainMember),
    }));
  }

  async findBySlugWithMembers(slug: string): Promise<RoomWithMembers | null> {
    const record = await this.prisma.room.findUnique({
      where: { slug },
      include: { members: true },
    });

    if (!record) {
      return null;
    }

    return {
      ...toDomainRoom(record),
      members: record.members.map(toDomainMember),
    };
  }

  async createWithCreator(input: CreateRoomRecordInput): Promise<RoomWithMembers> {
    const initialMembers: Prisma.RoomMemberCreateWithoutRoomInput[] = [
      { externalUserId: input.createdBy, role: input.initialMemberRole },
    ];

    if (input.initialPeerUserId && input.initialPeerUserId !== input.createdBy) {
      initialMembers.push({ externalUserId: input.initialPeerUserId, role: 'member' });
    }

    try {
      const created = await this.prisma.room.create({
        data: {
          slug: input.slug,
          name: input.name,
          type: input.type,
          visibility: input.visibility,
          allowedRoles: [...input.allowedRoles],
          createdBy: input.createdBy,
          members: { create: initialMembers },
        },
        include: { members: true },
      });

      return {
        ...toDomainRoom(created),
        members: created.members.map(toDomainMember),
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new RoomSlugConflictError(input.slug);
      }
      throw error;
    }
  }

  async updateBySlug(slug: string, input: UpdateRoomRecordInput): Promise<Room | null> {
    try {
      const updated = await this.prisma.room.update({
        where: { slug },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.visibility !== undefined ? { visibility: input.visibility } : {}),
          ...(input.allowedRoles !== undefined
            ? { allowedRoles: [...input.allowedRoles] }
            : {}),
          ...(input.isLocked !== undefined ? { isLocked: input.isLocked } : {}),
        },
      });
      return toDomainRoom(updated);
    } catch (error) {
      if (isRecordNotFoundError(error)) {
        return null;
      }
      throw error;
    }
  }

  async deleteBySlug(slug: string): Promise<boolean> {
    try {
      await this.prisma.room.delete({ where: { slug } });
      return true;
    } catch (error) {
      if (isRecordNotFoundError(error)) {
        return false;
      }
      throw error;
    }
  }

  async upsertMember(
    roomId: string,
    externalUserId: string,
    role: RoomMemberRole,
  ): Promise<RoomMember> {
    const member = await this.prisma.roomMember.upsert({
      where: { roomId_externalUserId: { roomId, externalUserId } },
      create: { roomId, externalUserId, role },
      update: { role },
    });
    return toDomainMember(member);
  }

  async removeMember(roomId: string, externalUserId: string): Promise<boolean> {
    const result = await this.prisma.roomMember.deleteMany({
      where: { roomId, externalUserId },
    });
    return result.count > 0;
  }
}
