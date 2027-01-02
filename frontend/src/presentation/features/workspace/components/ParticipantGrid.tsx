import type { ReactNode } from 'react';
import { Badge } from 'truncgil-uxigl/core';
import type { Participant } from '@domain/entities/Participant';
import {
  MAX_GRID_PARTICIPANTS,
  resolveGridColumns,
  sliceVisibleParticipants,
} from '@domain/utils/gridLayout';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { ParticipantCard } from './ParticipantCard';

export interface ParticipantGridProps {
  readonly participants: readonly Participant[];
  readonly localUserId?: string;
  readonly maxVisible?: number;
  readonly onStartDirectCall?: (participant: Participant) => void;
  readonly renderModerationControl?: (participant: Participant) => ReactNode;
  readonly renderParticipantMedia?: (participant: Participant) => ReactNode;
}

export function ParticipantGrid({
  participants,
  localUserId,
  maxVisible = MAX_GRID_PARTICIPANTS,
  onStartDirectCall,
  renderModerationControl,
  renderParticipantMedia,
}: ParticipantGridProps) {
  const { t } = useTranslation();
  const { visible, overflowCount } = sliceVisibleParticipants(participants, maxVisible);
  const columns = resolveGridColumns(visible.length);

  return (
    <div className="lc-participant-grid-wrap">
      <div
        className="lc-participant-grid"
        data-grid-columns={columns}
        role="list"
        aria-label={t('workspace.grid.ariaLabel')}
      >
        {visible.map((participant) => (
          <div key={participant.id} role="listitem" className="lc-participant-grid__item">
            <ParticipantCard
              participant={participant}
              isLocalUser={participant.id === localUserId}
              videoNode={renderParticipantMedia?.(participant)}
              onStartDirectCall={onStartDirectCall}
              moderationControl={renderModerationControl?.(participant)}
            />
          </div>
        ))}
      </div>

      {overflowCount > 0 ? (
        <div className="lc-participant-grid__overflow">
          <Badge tone="neutral" variant="tonal" size="sm" pill>
            {t('workspace.grid.overflow', { count: overflowCount })}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}
