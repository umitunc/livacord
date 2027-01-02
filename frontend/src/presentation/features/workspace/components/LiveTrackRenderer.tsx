import { VideoTrack, type TrackReference } from '@livekit/components-react';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface LiveTrackRendererProps {
  readonly trackRef: TrackReference;
  readonly participantName: string;
  readonly kind: 'camera' | 'screen_share';
  readonly className?: string;
}

/**
 * Renders a native LiveKit `<VideoTrack>` surface styled exclusively with
 * Livacord `--lc-*` tokens (zero `@livekit/components-styles` import).
 */
export function LiveTrackRenderer({
  trackRef,
  participantName,
  kind,
  className,
}: LiveTrackRendererProps) {
  const { t } = useTranslation();
  const isScreenShare = kind === 'screen_share';
  const label = isScreenShare
    ? t('livekit.aria.screenShareVideo', { name: participantName })
    : t('livekit.aria.liveVideo', { name: participantName });

  const classes = [
    'lc-live-video',
    isScreenShare ? 'lc-live-video--screenshare' : 'lc-live-video--camera',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <VideoTrack
      trackRef={trackRef}
      className={classes}
      aria-label={label}
      data-livekit-source={kind}
    />
  );
}
