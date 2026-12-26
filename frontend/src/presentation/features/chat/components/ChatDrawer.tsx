import type { ChatMessage } from '@domain/entities/ChatMessage';
import type { PinnedNote } from '@domain/entities/PinnedNote';
import { MessageList } from './MessageList';
import { PinnedNotesCard } from './PinnedNotesCard';

export interface ChatDrawerProps {
  readonly messages: readonly ChatMessage[];
  readonly pinnedNotes: readonly PinnedNote[];
  readonly currentUserId: string;
}

/** Body of the right drawer: pinned notes on top, the room's message flow below. */
export function ChatDrawer({ messages, pinnedNotes, currentUserId }: ChatDrawerProps) {
  return (
    <div className="lc-chat-drawer">
      <PinnedNotesCard notes={pinnedNotes} />
      <MessageList messages={messages} currentUserId={currentUserId} />
    </div>
  );
}
