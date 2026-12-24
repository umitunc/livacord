import { Avatar } from 'truncgil-uxigl/core';
import type { ChatMessage } from '@domain/entities/ChatMessage';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { formatMessageTime } from '../utils/formatMessageTime';

export interface MessageItemProps {
  readonly message: ChatMessage;
}

export function MessageItem({ message }: MessageItemProps) {
  const { locale } = useTranslation();

  return (
    <li className="lc-message">
      <Avatar name={message.authorName} size="sm" />
      <div className="lc-message__content">
        <div className="lc-message__meta">
          <span className="lc-message__author">{message.authorName}</span>
          <time className="lc-message__time" dateTime={message.sentAt}>
            {formatMessageTime(message.sentAt, locale)}
          </time>
        </div>
        {/* Rendered as plain text: React escapes it, so user content can never inject HTML. */}
        <p className="lc-message__body">{message.body}</p>
      </div>
    </li>
  );
}
