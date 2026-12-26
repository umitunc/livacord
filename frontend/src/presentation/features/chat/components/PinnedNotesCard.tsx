import { Pin } from 'lucide-react';
import type { PinnedNote } from '@domain/entities/PinnedNote';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface PinnedNotesCardProps {
  readonly notes: readonly PinnedNote[];
}

/** Highlighted card that keeps the room's pinned work notes above the message flow. */
export function PinnedNotesCard({ notes }: PinnedNotesCardProps) {
  const { t } = useTranslation();
  const items = notes.flatMap((note) =>
    note.items.map((item, index) => ({ key: `${note.id}-${index}`, item })),
  );

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="lc-pinned-notes" aria-label={t('chat.aria.pinnedNotes')}>
      <h3 className="lc-pinned-notes__title">
        <Pin size={14} aria-hidden="true" />
        {t('chat.pinned.title')}
      </h3>
      <ul className="lc-pinned-notes__list">
        {items.map(({ key, item }) => (
          <li key={key}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
