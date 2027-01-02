import { randomUUID } from 'node:crypto';
import type { Room, RoomVisibility, RoomWithMembers } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import { RoomSlugConflictError } from '@domain/errors/DomainError';
import type {
  CreateRoomRecordInput,
  RoomRepositoryPort,
  UpdateRoomRecordInput,
} from '@domain/ports/RoomRepositoryPort';

function cloneMember(member: RoomMember): RoomMember {
  return { ...member, createdAt: new Date(member.createdAt.getTime()) };
}

function cloneRoom(room: Room): Room {
  return {
    ...room,
    allowedRoles: [...room.allowedRoles],
    createdAt: new Date(room.createdAt.getTime()),
    updatedAt: new Date(room.updatedAt.getTime()),
  };
}

export class InMemoryRoomRepository implements RoomRepositoryPort {
  private readonly roomsBySlug = new Map<string, Room>();
  private readonly membersByRoomId = new Map<string, RoomMember[]>();

  async findAllWithMembers(visibility?: RoomVisibility): Promise<RoomWithMembers[]> {
    const result: RoomWithMembers[] = [];
    for (const room of this.roomsBySlug.values()) {
      if (visibility && room.visibility !== visibility) {
        continue;
      }
      const members = this.membersByRoomId.get(room.id) ?? [];
      result.push({ ...cloneRoom(room), members: members.map(cloneMember) });
    }
    return result;
  }

  async findBySlugWithMembers(slug: string): Promise<RoomWithMembers | null> {
    const room = this.roomsBySlug.get(slug);
    if (!room) {
      return null;
    }
    const members = this.membersByRoomId.get(room.id) ?? [];
    return { ...cloneRoom(room), members: members.map(cloneMember) };
  }

  async createWithCreator(input: CreateRoomRecordInput): Promise<RoomWithMembers> {
    if (this.roomsBySlug.has(input.slug)) {
      throw new RoomSlugConflictError(input.slug);
    }

    const now = new Date();
    const room: Room = {
      id: randomUUID(),
      slug: input.slug,
      name: input.name,
      type: input.type,
      visibility: input.visibility,
      allowedRoles: [...input.allowedRoles],
      isLocked: false,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    };

    const members: RoomMember[] = [
      {
        id: randomUUID(),
        roomId: room.id,
        externalUserId: input.createdBy,
        role: input.initialMemberRole,
        createdAt: now,
      },
    ];

    if (input.initialPeerUserId && input.initialPeerUserId !== input.createdBy) {
      members.push({
        id: randomUUID(),
        roomId: room.id,
        externalUserId: input.initialPeerUserId,
        role: 'member',
        createdAt: now,
      });
    }

    this.roomsBySlug.set(room.slug, room);
    this.membersByRoomId.set(room.id, members);
    return { ...cloneRoom(room), members: members.map(cloneMember) };
  }

  async updateBySlug(slug: string, input: UpdateRoomRecordInput): Promise<Room | null> {
    const existing = this.roomsBySlug.get(slug);
    if (!existing) {
      return null;
    }

    const updated: Room = {
      ...existing,
      name: input.name ?? existing.name,
      visibility: input.visibility ?? existing.visibility,
      allowedRoles:
        input.allowedRoles !== undefined ? [...input.allowedRoles] : [...existing.allowedRoles],
      isLocked: input.isLocked ?? existing.isLocked,
      updatedAt: new Date(),
    };

    this.roomsBySlug.set(slug, updated);
    return cloneRoom(updated);
  }

  async deleteBySlug(slug: string): Promise<boolean> {
    const existing = this.roomsBySlug.get(slug);
    if (!existing) {
      return false;
    }

    this.roomsBySlug.delete(slug);
    this.membersByRoomId.delete(existing.id);
    return true;
  }

  async upsertMember(
    roomId: string,
    externalUserId: string,
    role: RoomMemberRole,
  ): Promise<RoomMember> {
    const members = this.membersByRoomId.get(roomId) ?? [];
    const existingIndex = members.findIndex(
      (member) => member.externalUserId === externalUserId,
    );

    if (existingIndex >= 0) {
      const existing = members[existingIndex]!;
      const updated: RoomMember = { ...existing, role };
      members[existingIndex] = updated;
      this.membersByRoomId.set(roomId, members);
      return cloneMember(updated);
    }

    const created: RoomMember = {
      id: randomUUID(),
      roomId,
      externalUserId,
      role,
      createdAt: new Date(),
    };
    members.push(created);
    this.membersByRoomId.set(roomId, members);
    return cloneMember(created);
  }

  async removeMember(roomId: string, externalUserId: string): Promise<boolean> {
    const members = this.membersByRoomId.get(roomId);
    if (!members) {
      return false;
    }

    const nextMembers = members.filter((member) => member.externalUserId !== externalUserId);
    if (nextMembers.length === members.length) {
      return false;
    }

    this.membersByRoomId.set(roomId, nextMembers);
    return true;
  }
}
