import { type FormEvent, useState } from 'react';
import { Pin, Send } from 'lucide-react';
import { Button, Input } from 'truncgil-uxigl/core';
import {
  type ChatMessageValidationError,
  MAX_CHAT_MESSAGE_LENGTH,
} from '@domain/utils/validateChatMessage';
import { useTranslation } from '@presentation/hooks/useTranslation';
import type { ChatAction } from '../hooks/useRoomChat';

export interface MessageComposerProps {
  readonly onSend: ChatAction;
  /** Pins the current draft as a room work note instead of sending it. */
  readonly onPin: ChatAction;
}

export function MessageComposer({ onSend, onPin }: MessageComposerProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<ChatMessageValidationError | null>(null);
  const isBlank = draft.trim().length === 0;

  const handleChange = (value: string) => {
    setDraft(value);
    setError(null);
  };

  // Send and pin share the same flow: run the action, clear the draft on success.
  const submitWith = (action: ChatAction) => {
    const result = action(draft);
    if (result === null) {
      setDraft('');
    }
    setError(result);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitWith(onSend);
  };

  // An empty message is blocked by the disabled buttons, so only the length error is shown.
  const errorText =
    error === 'messageTooLong'
      ? t('chat.error.messageTooLong', { max: MAX_CHAT_MESSAGE_LENGTH })
      : undefined;

  return (
    <form className="lc-composer" onSubmit={handleSubmit}>
      <div className="lc-composer__field">
        <Input
          name="message"
          value={draft}
          onChange={handleChange}
          placeholder={t('chat.composer.placeholder')}
          aria-label={t('chat.composer.label')}
          errorText={errorText}
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        iconOnly
        disabled={isBlank}
        aria-label={t('chat.composer.pin')}
        title={t('chat.composer.pin')}
        onClick={() => submitWith(onPin)}
      >
        <Pin size={15} aria-hidden="true" />
      </Button>
      <Button
        type="submit"
        variant="filled"
        size="sm"
        iconOnly
        disabled={isBlank}
        aria-label={t('chat.composer.send')}
      >
        <Send size={15} aria-hidden="true" />
      </Button>
    </form>
  );
}
