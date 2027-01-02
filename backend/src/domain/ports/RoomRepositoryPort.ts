import type { Room, RoomType, RoomVisibility, RoomWithMembers } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';

export interface CreateRoomRecordInput {
  readonly slug: string;
  readonly name: string;
  readonly type: RoomType;
  readonly visibility: RoomVisibility;
  readonly allowedRoles: readonly string[];
  readonly createdBy: string;
  readonly initialMemberRole: RoomMemberRole;
  readonly initialPeerUserId?: string;
}

export interface UpdateRoomRecordInput {
  readonly name?: string;
  readonly visibility?: RoomVisibility;
  readonly allowedRoles?: readonly string[];
  readonly isLocked?: boolean;
}

export interface RoomRepositoryPort {
  findAllWithMembers(visibility?: RoomVisibility): Promise<RoomWithMembers[]>;
  findBySlugWithMembers(slug: string): Promise<RoomWithMembers | null>;
  createWithCreator(input: CreateRoomRecordInput): Promise<RoomWithMembers>;
  updateBySlug(slug: string, input: UpdateRoomRecordInput): Promise<Room | null>;
  deleteBySlug(slug: string): Promise<boolean>;
  upsertMember(
    roomId: string,
    externalUserId: string,
    role: RoomMemberRole,
  ): Promise<RoomMember>;
  removeMember(roomId: string, externalUserId: string): Promise<boolean>;
}
