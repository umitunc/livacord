import { Hash, Phone, Volume2 } from 'lucide-react';
import type { RoomKind } from '@domain/entities/Room';
import { LocaleToggle, StatusBadge, ThemeToggle } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';

function RoomHeaderIcon({ roomKind }: { readonly roomKind?: RoomKind | null }) {
  if (roomKind === 'text') {
    return <Hash size={17} className="lc-stage-icon" aria-hidden="true" />;
  }
  if (roomKind === 'p2p') {
    return <Phone size={17} className="lc-stage-icon" aria-hidden="true" />;
  }
  if (roomKind === 'voice' || roomKind === 'video') {
    return <Volume2 size={17} className="lc-stage-icon" aria-hidden="true" />;
  }
  return null;
}

export interface WorkspaceHeaderProps {
  readonly roomLabel?: string;
  readonly roomKind?: RoomKind | null;
  readonly participantCount: number;
  readonly isSpotlight: boolean;
  readonly isRoomLocked?: boolean;
}

export function WorkspaceHeader({
  roomLabel,
  roomKind,
  participantCount,
  isSpotlight,
  isRoomLocked = false,
}: WorkspaceHeaderProps) {
  const { t } = useTranslation();
  const isTextChannel = roomKind === 'text';
  const title = roomLabel ?? t('workspace.header.emptyTitle');
  const participantsKey =
    participantCount === 1
      ? 'workspace.header.participantsOne'
      : 'workspace.header.participants';
  const subtitle = !roomLabel
    ? t('workspace.header.emptySubtitle')
    : isTextChannel
      ? t('workspace.header.textChannel')
      : t(participantsKey, { count: participantCount });

  return (
    <div className="lc-header-bar">
      <div className="lc-header-title-group">
        <RoomHeaderIcon roomKind={roomKind} />
        <div className="lc-stage-heading">
          <h1 className="lc-stage-title">{title}</h1>
          <div className="lc-stage-subtitle">{subtitle}</div>
        </div>
      </div>
      <div className="lc-header-actions">
        {isRoomLocked ? (
          <StatusBadge
            variant="private"
            size="sm"
            labelKey="workspace.header.roomLocked"
            className="lc-header-locked"
          />
        ) : null}
        {isSpotlight ? (
          <StatusBadge variant="spotlight" size="sm" className="lc-header-spotlight" />
        ) : null}
        <LocaleToggle size="xs" />
        <ThemeToggle size="xs" />
      </div>
    </div>
  );
}
