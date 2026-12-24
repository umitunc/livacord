export interface ChatMessage {
  readonly id: string;
  readonly roomId: string;
  readonly authorId: string;
  readonly authorName: string;
  readonly body: string;
  /** ISO-8601 timestamp of when the message was sent. */
  readonly sentAt: string;
}
