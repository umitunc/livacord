import { useEffect, useRef } from 'react';
import { MessagesSquare } from 'lucide-react';
import type { ChatMessage } from '@domain/entities/ChatMessage';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { MessageItem } from './MessageItem';

export interface MessageListProps {
  readonly messages: readonly ChatMessage[];
}

export function MessageList({ messages }: MessageListProps) {
  const { t } = useTranslation();
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view whenever one is added or the room changes.
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="lc-message-empty">
        <MessagesSquare size={28} aria-hidden="true" />
        <strong className="lc-message-empty__title">{t('chat.empty.title')}</strong>
        <p className="lc-message-empty__body">{t('chat.empty.body')}</p>
      </div>
    );
  }

  return (
    <>
      <ol className="lc-message-list" aria-label={t('chat.aria.messageList')} aria-live="polite">
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))}
      </ol>
      <div ref={endRef} aria-hidden="true" />
    </>
  );
}
