import { useEffect, useRef } from 'react';
import { MessagesSquare } from 'lucide-react';
import type { ChatMessage } from '@domain/entities/ChatMessage';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { findScrollParent, isNearBottom } from '../utils/scrollPosition';
import { MessageItem } from './MessageItem';

export interface MessageListProps {
  readonly messages: readonly ChatMessage[];
  /** Own messages always scroll into view, even if the user had scrolled up. */
  readonly currentUserId: string;
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
  const { t } = useTranslation();
  const endRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);
  const hasMessages = messages.length > 0;

  // Remember whether the user is reading at the bottom or has scrolled up.
  useEffect(() => {
    const container = findScrollParent(endRef.current);
    if (!container) {
      return undefined;
    }
    const handleScroll = () => {
      isAtBottomRef.current = isNearBottom(container);
    };
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [hasMessages]);

  // Follow new messages only when the user is at the bottom or sent the message.
  useEffect(() => {
    const isOwnMessage = messages.at(-1)?.authorId === currentUserId;
    if (isAtBottomRef.current || isOwnMessage) {
      endRef.current?.scrollIntoView?.({ block: 'end' });
    }
  }, [messages, currentUserId]);

  if (!hasMessages) {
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
