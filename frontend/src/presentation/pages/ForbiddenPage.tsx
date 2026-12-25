import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { Badge, Button } from 'truncgil-uxigl/core';
import { BrandLogo, LocaleToggle, ThemeToggle } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { extractRoomFromHash } from '@presentation/routing/appRoutes';

export interface ForbiddenPageProps {
  readonly onReturnToWorkspace: () => void;
  readonly roomName?: string;
}

function resolveRoomName(propRoomName?: string): string | undefined {
  const trimmedProp = propRoomName?.trim();
  if (trimmedProp && trimmedProp.length > 0) {
    return trimmedProp;
  }
  if (typeof window === 'undefined') {
    return undefined;
  }
  return extractRoomFromHash(window.location.hash);
}

export function ForbiddenPage({ onReturnToWorkspace, roomName }: ForbiddenPageProps) {
  const { t } = useTranslation();
  const resolvedRoomName = resolveRoomName(roomName);

  return (
    <div className="lc-forbidden-page" aria-label={t('forbidden.aria.page')}>
      <header className="lc-forbidden__topbar">
        <BrandLogo variant="wordmark" height={28} />
        <div className="lc-forbidden__topbar-right">
          <span className="lc-forbidden__topbar-tag">
            <span className="lc-forbidden__topbar-dot" aria-hidden="true" />
            <span>{t('forbidden.headerTag')}</span>
          </span>
          <div className="lc-forbidden__topbar-controls">
            <LocaleToggle size="xs" />
            <ThemeToggle size="xs" />
          </div>
        </div>
      </header>

      <main className="lc-forbidden__main">
        <section className="lc-forbidden__card" aria-labelledby="lc-forbidden-heading">
          <div className="lc-forbidden__visual">
            <div className="lc-forbidden__ambient-aura" aria-hidden="true" />
            <img
              src="/assets/logo/livacord-maskod.png"
              alt={t('forbidden.aria.mascot')}
              className="lc-forbidden__mascot"
            />
            <div className="lc-forbidden__shield-cluster">
              <div className="lc-forbidden__shield-frame" aria-hidden="true">
                <ShieldAlert size={96} strokeWidth={1.35} className="lc-forbidden__shield-outline" />
                <span className="lc-forbidden__shield-lock">
                  <Lock size={28} strokeWidth={2.2} />
                </span>
              </div>
              <Badge
                variant="filled"
                tone="secondary"
                pill
                size="sm"
                className="lc-forbidden__status-badge"
              >
                {t('forbidden.badge')}
              </Badge>
            </div>
          </div>

          <h1 id="lc-forbidden-heading" className="lc-forbidden__title">
            {t('forbidden.title')}
          </h1>
          <p className="lc-forbidden__description">{t('forbidden.description')}</p>

          {resolvedRoomName ? (
            <p className="lc-forbidden__room-pill">
              <Lock size={13} aria-hidden="true" />
              <span>{t('forbidden.roomLabel', { room: resolvedRoomName })}</span>
            </p>
          ) : null}

          <div className="lc-forbidden__actions">
            <Button
              type="button"
              variant="filled"
              size="md"
              className="lc-forbidden__cta"
              leadingIcon={<ArrowLeft size={16} aria-hidden="true" />}
              onClick={onReturnToWorkspace}
            >
              {t('forbidden.backToWorkspace')}
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
