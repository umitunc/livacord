import type { ReactNode } from 'react';
import { Hash, MonitorPlay } from 'lucide-react';
import type { Participant } from '@domain/entities/Participant';
import type { RoomKind } from '@domain/entities/Room';
import type { ScreenShareSession } from '@domain/entities/ScreenShareSession';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { useScreenShareSpotlight } from '../hooks/useScreenShareSpotlight';
import { ParticipantGrid } from './ParticipantGrid';
import { ScreenShareView } from './ScreenShareView';

export interface CallStageProps {
  readonly activeRoomId: string | null;
  readonly activeRoomKind: RoomKind | null;
  readonly participants: readonly Participant[];
  readonly screenShares: readonly ScreenShareSession[];
  readonly localUserId?: string;
  readonly onStartDirectCall?: (participant: Participant) => void;
  readonly renderModerationControl?: (participant: Participant) => ReactNode;
  readonly renderScreenShareMedia?: (session: ScreenShareSession) => ReactNode;
  readonly renderParticipantMedia?: (participant: Participant) => ReactNode;
}

export function CallStage({
  activeRoomId,
  activeRoomKind,
  participants,
  screenShares,
  localUserId,
  onStartDirectCall,
  renderModerationControl,
  renderScreenShareMedia,
  renderParticipantMedia,
}: CallStageProps) {
  const { t } = useTranslation();
  const spotlight = useScreenShareSpotlight(screenShares, participants);

  if (!activeRoomId) {
    return (
      <section className="lc-call-stage lc-call-stage--empty" data-stage-layout="empty">
        <div className="lc-empty-stage lc-surface-card">
          <span className="lc-empty-stage__icon" aria-hidden="true">
            <MonitorPlay size={22} />
          </span>
          <h2 className="lc-empty-stage__title">{t('workspace.stage.emptyTitle')}</h2>
          <p className="lc-empty-stage__description">{t('workspace.stage.emptyDescription')}</p>
        </div>
      </section>
    );
  }

  if (activeRoomKind === 'text') {
    return (
      <section className="lc-call-stage lc-call-stage--empty" data-stage-layout="chat">
        <div className="lc-empty-stage lc-surface-card">
          <span className="lc-empty-stage__icon lc-empty-stage__icon--text" aria-hidden="true">
            <Hash size={22} />
          </span>
          <h2 className="lc-empty-stage__title">{t('workspace.stage.textChannelTitle')}</h2>
          <p className="lc-empty-stage__description">
            {t('workspace.stage.textChannelDescription')}
          </p>
        </div>
      </section>
    );
  }

  if (spotlight.isSpotlight) {
    return (
      <section className="lc-call-stage" data-stage-layout="spotlight">
        <ScreenShareView
          session={spotlight.spotlightSession}
          presenter={spotlight.presenter}
          participants={participants}
          mediaNode={renderScreenShareMedia?.(spotlight.spotlightSession)}
        />
      </section>
    );
  }

  return (
    <section className="lc-call-stage lc-call-stage--grid" data-stage-layout="grid">
      <ParticipantGrid
        participants={participants}
        localUserId={localUserId}
        onStartDirectCall={onStartDirectCall}
        renderModerationControl={renderModerationControl}
        renderParticipantMedia={renderParticipantMedia}
      />
    </section>
  );
}
