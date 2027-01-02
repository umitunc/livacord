export type RoomMemberRole = 'admin' | 'moderator' | 'member';

export interface RoomMember {
  readonly id: string;
  readonly roomId: string;
  readonly externalUserId: string;
  readonly role: RoomMemberRole;
  readonly createdAt: Date;
}
