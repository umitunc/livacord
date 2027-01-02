export interface RoomMessage {
  readonly id: string;
  readonly roomId: string;
  readonly senderId: string;
  readonly senderName: string;
  readonly content: string;
  readonly isPinned: boolean;
  readonly createdAt: Date;
}
