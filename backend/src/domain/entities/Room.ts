import type { RoomMember } from './RoomMember';

export type RoomType = 'voice_video' | 'text' | 'p2p';

export type RoomVisibility = 'public' | 'private';

export interface Room {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly type: RoomType;
  readonly visibility: RoomVisibility;
  readonly allowedRoles: readonly string[];
  readonly isLocked: boolean;
  readonly createdBy: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface RoomWithMembers extends Room {
  readonly members: readonly RoomMember[];
}
