import { type KeyboardEvent, useCallback } from 'react';
import { Globe, ShieldCheck } from 'lucide-react';
import type { RoomVisibility } from '@domain/entities/Room';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface RoomVisibilitySelectorProps {
  readonly value: RoomVisibility;
  readonly onChange: (next: RoomVisibility) => void;
}

export function RoomVisibilitySelector({ value, onChange }: RoomVisibilitySelectorProps) {
  const { t } = useTranslation();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (
        event.key === 'ArrowRight' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        onChange(value === 'public' ? 'private' : 'public');
      }
    },
    [onChange, value],
  );

  return (
    <div className="lc-create-room__field">
      <span className="lc-create-room__label" id="lc-visibility-label">
        {t('moderation.createRoom.visibilityLabel')}
      </span>
      <div
        role="radiogroup"
        aria-labelledby="lc-visibility-label"
        className="lc-visibility-grid"
      >
        <button
          type="button"
          role="radio"
          aria-checked={value === 'public'}
          className={`lc-visibility-card ${value === 'public' ? 'lc-visibility-card--selected lc-visibility-card--public' : ''}`}
          onClick={() => onChange('public')}
          onKeyDown={handleKeyDown}
        >
          <span className="lc-visibility-card__icon" aria-hidden="true">
            <Globe size={18} />
          </span>
          <span className="lc-visibility-card__copy">
            <strong>{t('moderation.createRoom.visibilityPublicTitle')}</strong>
            <span>{t('moderation.createRoom.visibilityPublicDesc')}</span>
          </span>
          <span className="lc-visibility-card__radio" aria-hidden="true" />
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={value === 'private'}
          className={`lc-visibility-card ${value === 'private' ? 'lc-visibility-card--selected lc-visibility-card--private' : ''}`}
          onClick={() => onChange('private')}
          onKeyDown={handleKeyDown}
        >
          <span className="lc-visibility-card__icon" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
          <span className="lc-visibility-card__copy">
            <strong>{t('moderation.createRoom.visibilityPrivateTitle')}</strong>
            <span>{t('moderation.createRoom.visibilityPrivateDesc')}</span>
          </span>
          <span className="lc-visibility-card__radio" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
