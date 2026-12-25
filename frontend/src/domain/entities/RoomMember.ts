import type { PresenceStatus } from './Preferences';
import type { RoomVisibility } from './Room';

export type RoomMemberRole = 'admin' | 'moderator' | 'member';

export type CreateRoomType = 'voice_video' | 'text' | 'p2p';

export interface RoomMember {
  readonly id: string;
  readonly displayName: string;
  readonly email: string;
  readonly role: RoomMemberRole;
  readonly presence: PresenceStatus;
}

export interface CreateRoomInput {
  readonly name: string;
  readonly type: CreateRoomType;
  readonly visibility: RoomVisibility;
  readonly allowedRoles: readonly string[];
}

export type CreateRoomValidationError =
  | 'emptyName'
  | 'nameTooShort'
  | 'nameTooLong'
  | 'invalidNameFormat'
  | 'missingAllowedRoles';
