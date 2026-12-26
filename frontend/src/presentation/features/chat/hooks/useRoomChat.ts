import { useCallback, useMemo, useState } from 'react';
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

export interface RoomChat {
  readonly messages: readonly ChatMessage[];
  readonly pinnedNotes: readonly PinnedNote[];
  /** Returns the validation error, or `null` when the message was sent. */
  readonly sendMessage: (body: string) => ChatMessageValidationError | null;
}

/**
 * In-memory chat state for M1. Messages are kept per room, so switching rooms and
 * coming back keeps what the user sent. A real-time adapter replaces this later.
 */
export function useRoomChat(roomId: string | null, author: Participant): RoomChat {
  const [messagesByRoom, setMessagesByRoom] = useState(chatMessagesByRoom);

  const messages = roomId ? (messagesByRoom[roomId] ?? NO_MESSAGES) : NO_MESSAGES;
  const pinnedNotes = useMemo(
    () => (roomId ? (pinnedNotesByRoom[roomId] ?? NO_NOTES) : NO_NOTES),
    [roomId],
  );

  const sendMessage = useCallback(
    (body: string): ChatMessageValidationError | null => {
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
      setMessagesByRoom((current) => ({
        ...current,
        [roomId]: [...(current[roomId] ?? NO_MESSAGES), message],
      }));
      return null;
    },
    [roomId, author.id, author.displayName],
  );

  return { messages, pinnedNotes, sendMessage };
}
