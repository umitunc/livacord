import type { Room, RoomVisibility, RoomWithMembers } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import type {
  CreateRoomRecordInput,
  RoomRepositoryPort,
  UpdateRoomRecordInput,
} from '@domain/ports/RoomRepositoryPort';

/** Minimal test stub implementing `RoomRepositoryPort` for application unit tests. */
export class RoomPortStub implements RoomRepositoryPort {
  private readonly rooms = new Map<string, RoomWithMembers>();
  private counter = 0;

  async findAllWithMembers(visibility?: RoomVisibility): Promise<RoomWithMembers[]> {
    return [...this.rooms.values()].filter(
      (room) => !visibility || room.visibility === visibility,
    );
  }

  async findBySlugWithMembers(slug: string): Promise<RoomWithMembers | null> {
    return this.rooms.get(slug) ?? null;
  }

  async createWithCreator(input: CreateRoomRecordInput): Promise<RoomWithMembers> {
    this.counter += 1;
    const now = new Date('2026-12-31T12:00:00Z');
    const id = `room-${this.counter}`;
    const members: RoomMember[] = [
      {
        id: `member-${this.counter}-1`,
        roomId: id,
        externalUserId: input.createdBy,
        role: input.initialMemberRole,
        createdAt: now,
      },
    ];
    if (input.initialPeerUserId && input.initialPeerUserId !== input.createdBy) {
      members.push({
        id: `member-${this.counter}-2`,
        roomId: id,
        externalUserId: input.initialPeerUserId,
        role: 'member',
        createdAt: now,
      });
    }
    const created: RoomWithMembers = {
      id,
      slug: input.slug,
      name: input.name,
      type: input.type,
      visibility: input.visibility,
      allowedRoles: [...input.allowedRoles],
      isLocked: false,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
      members,
    };
    this.rooms.set(created.slug, created);
    return created;
  }

  async updateBySlug(slug: string, input: UpdateRoomRecordInput): Promise<Room | null> {
    const existing = this.rooms.get(slug);
    if (!existing) return null;
    const updated: RoomWithMembers = {
      ...existing,
      name: input.name ?? existing.name,
      visibility: input.visibility ?? existing.visibility,
      allowedRoles: input.allowedRoles ? [...input.allowedRoles] : existing.allowedRoles,
      isLocked: input.isLocked ?? existing.isLocked,
      updatedAt: new Date('2026-12-31T12:05:00Z'),
    };
    this.rooms.set(slug, updated);
    return updated;
  }

  async deleteBySlug(slug: string): Promise<boolean> {
    return this.rooms.delete(slug);
  }

  async upsertMember(
    roomId: string,
    externalUserId: string,
    role: RoomMemberRole,
  ): Promise<RoomMember> {
    const room = [...this.rooms.values()].find((item) => item.id === roomId)!;
    const existing = room.members.find((item) => item.externalUserId === externalUserId);
    const next: RoomMember = existing
      ? { ...existing, role }
      : {
          id: `member-${++this.counter}`,
          roomId,
          externalUserId,
          role,
          createdAt: new Date('2026-12-31T12:00:00Z'),
        };
    const members = existing
      ? room.members.map((item) => (item.externalUserId === externalUserId ? next : item))
      : [...room.members, next];
    this.rooms.set(room.slug, { ...room, members });
    return next;
  }

  async removeMember(roomId: string, externalUserId: string): Promise<boolean> {
    const room = [...this.rooms.values()].find((item) => item.id === roomId);
    if (!room) return false;
    const members = room.members.filter((item) => item.externalUserId !== externalUserId);
    if (members.length === room.members.length) return false;
    this.rooms.set(room.slug, { ...room, members });
    return true;
  }
}
