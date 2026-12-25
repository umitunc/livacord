export type RoomVisibility = 'public' | 'private';

export type RoomKind = 'voice' | 'video' | 'text' | 'p2p';

export interface Room {
  readonly id: string;
  readonly kind: RoomKind;
  readonly visibility: RoomVisibility;
  readonly allowedRoles?: readonly string[];
  readonly customName?: string;
  readonly isRestricted?: boolean;
}
