import { PhoneCall, PhoneOff } from 'lucide-react';
import { Button } from 'truncgil-uxigl/core';
import type { DirectCallSession } from '@domain/entities/DirectCallSession';
import { AvatarWithPresence, StatusBadge } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface IncomingCallBannerProps {
  readonly session: DirectCallSession | null;
  readonly onAccept: () => void;
  readonly onDecline: () => void;
}

export function IncomingCallBanner({
  session,
  onAccept,
  onDecline,
}: IncomingCallBannerProps) {
  const { t } = useTranslation();

  if (!session) {
    return null;
  }

  return (
    <aside
      className="lc-incoming-call"
      role="alertdialog"
      aria-live="assertive"
      aria-label={t('directCall.status.ringingIncoming')}
    >
      <div className="lc-incoming-call__header">
        <AvatarWithPresence name={session.peerName} size="md" status="online" isSpeaking />
        <div className="lc-incoming-call__meta">
          <div className="lc-incoming-call__title-row">
            <strong className="lc-incoming-call__name">{session.peerName}</strong>
            <StatusBadge
              variant="private"
              size="xs"
              labelKey="directCall.badge.p2p"
              showIcon={false}
            />
          </div>
          <p className="lc-incoming-call__subtitle">
            {t('directCall.incoming.subtitle', { name: session.peerName })}
          </p>
        </div>
      </div>

      <div className="lc-incoming-call__actions">
        <Button
          type="button"
          variant="danger"
          size="xs"
          pill
          leadingIcon={<PhoneOff size={13} aria-hidden="true" />}
          onClick={onDecline}
        >
          {t('directCall.action.decline')}
        </Button>
        <Button
          type="button"
          variant="filled"
          size="xs"
          pill
          leadingIcon={<PhoneCall size={13} aria-hidden="true" />}
          onClick={onAccept}
        >
          {t('directCall.action.accept')}
        </Button>
      </div>
    </aside>
  );
}
