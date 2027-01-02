import { AlertTriangle, Loader2, Radio, RefreshCw, WifiOff } from 'lucide-react';
import { Badge, type SemanticTone } from 'truncgil-uxigl/core';
import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import type { ConnectionPhase } from '@domain/entities/MediaConnection';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface ConnectionStatusPillProps {
  readonly phase?: ConnectionPhase;
  readonly className?: string;
}

type LiveConnectionPhase = Exclude<ConnectionPhase, 'demo'>;

const PHASE_LABEL_KEYS: Record<LiveConnectionPhase, TranslationKey> = {
  connecting: 'livekit.status.connecting',
  connected: 'livekit.status.connected',
  reconnecting: 'livekit.status.reconnecting',
  disconnected: 'livekit.status.disconnected',
  error: 'livekit.status.error',
};

const PHASE_TONES: Record<LiveConnectionPhase, SemanticTone> = {
  connecting: 'info',
  connected: 'success',
  reconnecting: 'warning',
  disconnected: 'neutral',
  error: 'danger',
};

function PhaseIcon({ phase }: { readonly phase: LiveConnectionPhase }) {
  switch (phase) {
    case 'connecting':
      return <Loader2 size={11} className="lc-connection-pill__spin" aria-hidden="true" />;
    case 'connected':
      return <Radio size={11} aria-hidden="true" />;
    case 'reconnecting':
      return <RefreshCw size={11} className="lc-connection-pill__spin" aria-hidden="true" />;
    case 'disconnected':
      return <WifiOff size={11} aria-hidden="true" />;
    case 'error':
      return <AlertTriangle size={11} aria-hidden="true" />;
  }
}

/**
 * Displays live WebRTC connection state inside the workspace header.
 * Returns `null` in `'demo'` mode to preserve 100% Mockup 02 visual parity.
 */
export function ConnectionStatusPill({ phase, className }: ConnectionStatusPillProps) {
  const { t } = useTranslation();

  if (!phase || phase === 'demo') {
    return null;
  }

  const classes = ['lc-connection-pill', `lc-connection-pill--${phase}`, className ?? '']
    .filter(Boolean)
    .join(' ');
  const role = phase === 'error' ? 'alert' : 'status';

  return (
    <span role={role} className={classes}>
      <Badge
        tone={PHASE_TONES[phase]}
        variant={phase === 'connected' || phase === 'error' ? 'filled' : 'tonal'}
        size="xs"
        pill
        pulse={phase === 'connected'}
        leadingIcon={<PhaseIcon phase={phase} />}
      >
        {t(PHASE_LABEL_KEYS[phase])}
      </Badge>
    </span>
  );
}
