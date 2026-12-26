import { useCallback, useState } from 'react';
import type { ChatMessage } from '@domain/entities/ChatMessage';
import type { Participant } from '@domain/entities/Participant';
import type { PinnedNote } from '@domain/entities/PinnedNote';
import {
  type ChatMessageValidationError,
  validateChatMessage,
} from '@domain/utils/validateChatMessage';
import { chatMessagesByRoom, pinnedNotesByRoom } from '../mocks/chatFixtures';
import { createLocalId } from '../utils/createLocalId';

const NO_MESSAGES: readonly ChatMessage[] = [];
const NO_NOTES: readonly PinnedNote[] = [];

/** Returns the validation error, or `null` when the action succeeded. */
export type ChatAction = (body: string) => ChatMessageValidationError | null;

export interface RoomChat {
  readonly messages: readonly ChatMessage[];
  readonly pinnedNotes: readonly PinnedNote[];
  readonly sendMessage: ChatAction;
  /** Pins the given text as a new work note of the active room. */
  readonly pinNote: ChatAction;
}

type ItemsByRoom<T> = Readonly<Record<string, readonly T[]>>;

function appendToRoom<T>(current: ItemsByRoom<T>, roomId: string, item: T): ItemsByRoom<T> {
  return { ...current, [roomId]: [...(current[roomId] ?? []), item] };
}

/**
 * In-memory chat state for M1. Messages and pinned notes are kept per room, so
 * switching rooms and coming back keeps what the user added. A real-time adapter
 * replaces this later.
 */
export function useRoomChat(roomId: string | null, author: Participant): RoomChat {
  const [messagesByRoom, setMessagesByRoom] =
    useState<ItemsByRoom<ChatMessage>>(chatMessagesByRoom);
  const [notesByRoom, setNotesByRoom] = useState<ItemsByRoom<PinnedNote>>(pinnedNotesByRoom);

  const messages = roomId ? (messagesByRoom[roomId] ?? NO_MESSAGES) : NO_MESSAGES;
  const pinnedNotes = roomId ? (notesByRoom[roomId] ?? NO_NOTES) : NO_NOTES;

  const sendMessage = useCallback<ChatAction>(
    (body) => {
      if (!roomId) {
        return null;
      }
      const validation = validateChatMessage(body);
      if (!validation.isValid) {
        return validation.error;
      }

      const message: ChatMessage = {
        id: createLocalId('msg'),
        roomId,
        authorId: author.id,
        authorName: author.displayName,
        body: validation.body,
        sentAt: new Date().toISOString(),
      };
      setMessagesByRoom((current) => appendToRoom(current, roomId, message));
      return null;
    },
    [roomId, author.id, author.displayName],
  );

  const pinNote = useCallback<ChatAction>(
    (body) => {
      if (!roomId) {
        return null;
      }
      // A note follows the same rules as a message: not blank, within the length limit.
      const validation = validateChatMessage(body);
      if (!validation.isValid) {
        return validation.error;
      }

      const note: PinnedNote = { id: createLocalId('note'), roomId, items: [validation.body] };
      setNotesByRoom((current) => appendToRoom(current, roomId, note));
      return null;
    },
    [roomId],
  );

  return { messages, pinnedNotes, sendMessage, pinNote };
}
