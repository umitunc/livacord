import type { Room, RoomType, RoomVisibility, RoomWithMembers } from '@domain/entities/Room';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';

export interface RoomMemberDto {
  readonly id: string;
  readonly roomId: string;
  readonly externalUserId: string;
  readonly role: RoomMemberRole;
  readonly createdAt: string;
}

export interface RoomResponseDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly type: RoomType;
  readonly visibility: RoomVisibility;
  readonly allowedRoles: readonly string[];
  readonly isLocked: boolean;
  readonly createdBy: string;
  readonly memberCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateRoomDto {
  readonly name: string;
  readonly slug?: string;
  readonly type: RoomType;
  readonly visibility: RoomVisibility;
  readonly allowedRoles?: readonly string[];
  readonly peerUserId?: string;
}

export interface UpdateRoomDto {
  readonly name?: string;
  readonly visibility?: RoomVisibility;
  readonly allowedRoles?: readonly string[];
  readonly isLocked?: boolean;
}

export interface UpsertRoomMemberDto {
  readonly externalUserId: string;
  readonly role: RoomMemberRole;
}

export function toRoomMemberDto(member: RoomMember): RoomMemberDto {
  return {
    id: member.id,
    roomId: member.roomId,
    externalUserId: member.externalUserId,
    role: member.role,
    createdAt: member.createdAt.toISOString(),
  };
}

export function toRoomResponseDto(room: Room, memberCount: number): RoomResponseDto {
  return {
    id: room.id,
    slug: room.slug,
    name: room.name,
    type: room.type,
    visibility: room.visibility,
    allowedRoles: [...room.allowedRoles],
    isLocked: room.isLocked,
    createdBy: room.createdBy,
    memberCount,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
  };
}

export function toRoomWithMembersDto(room: RoomWithMembers): {
  readonly room: RoomResponseDto;
  readonly members: RoomMemberDto[];
} {
  return {
    room: toRoomResponseDto(room, room.members.length),
    members: room.members.map(toRoomMemberDto),
  };
}
