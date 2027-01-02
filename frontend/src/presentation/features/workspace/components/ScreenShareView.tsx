import type { ReactNode } from 'react';
import type { Participant } from '@domain/entities/Participant';
import type { ScreenShareSession } from '@domain/entities/ScreenShareSession';
import { StatusBadge } from '@presentation/components/common';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { ScreenShareStrip } from './ScreenShareStrip';

export interface ScreenShareViewProps {
  readonly session: ScreenShareSession;
  readonly presenter: Participant;
  readonly participants: readonly Participant[];
  readonly mediaNode?: ReactNode;
}

const CODE_LINE_KEYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function ScreenShareView({
  session,
  presenter,
  participants,
  mediaNode,
}: ScreenShareViewProps) {
  const { t } = useTranslation();
  const resolution = session.resolution ?? '1080p';
  const frameRate = `${session.frameRate ?? 60}fps`;

  return (
    <section
      className="lc-screenshare"
      aria-label={t('workspace.stage.screenSharePreview', { name: presenter.displayName })}
    >
      <div className="lc-screenshare__surface">
        <div className="lc-screenshare__window-bar" aria-hidden="true">
          <span className="lc-screenshare__dot lc-screenshare__dot--magenta" />
          <span className="lc-screenshare__dot lc-screenshare__dot--amber" />
          <span className="lc-screenshare__dot lc-screenshare__dot--emerald" />
        </div>

        <div className="lc-screenshare__canvas" aria-hidden={mediaNode ? undefined : true}>
          {mediaNode ?? (
            <>
              <div className="lc-screenshare__code">
                {CODE_LINE_KEYS.map((line) => (
                  <span key={line} className="lc-screenshare__code-line" />
                ))}
              </div>
              <div className="lc-screenshare__preview-panel" />
            </>
          )}
        </div>

        <div className="lc-screenshare__overlay">
          <StatusBadge variant="live" size="xs" />
          <span className="lc-screenshare__presenter">
            {t('workspace.stage.sharingNow', {
              name: presenter.displayName,
              resolution,
              fps: frameRate,
            })}
          </span>
        </div>
      </div>

      <ScreenShareStrip participants={participants} />
    </section>
  );
}
