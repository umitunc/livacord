import { type FormEvent, useState } from 'react';
import { Send } from 'lucide-react';
import { Button, Input } from 'truncgil-uxigl/core';
import {
  type ChatMessageValidationError,
  MAX_CHAT_MESSAGE_LENGTH,
} from '@domain/utils/validateChatMessage';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface MessageComposerProps {
  /** Returns the validation error, or `null` when the message was sent. */
  readonly onSend: (body: string) => ChatMessageValidationError | null;
}

export function MessageComposer({ onSend }: MessageComposerProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<ChatMessageValidationError | null>(null);
  const isBlank = draft.trim().length === 0;

  const handleChange = (value: string) => {
    setDraft(value);
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onSend(draft);
    if (result === null) {
      setDraft('');
    }
    setError(result);
  };

  // An empty message is blocked by the disabled button, so only the length error is shown.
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
          maxLength={MAX_CHAT_MESSAGE_LENGTH}
          errorText={errorText}
        />
      </div>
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
