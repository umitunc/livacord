import type { LocaleCode, ThemePreference } from '@domain/entities/Preferences';

export type { HostSession, HostUserRole } from '@domain/entities/HostSession';
export type { LocaleCode, ThemeMode, ThemePreference } from '@domain/entities/Preferences';
export type { HostAuthBridgePort } from '@domain/ports/HostAuthBridgePort';
export type { WorkspaceProviderProps } from '@presentation/providers/WorkspaceProvider';

export interface LiveKitWorkspaceProps {
  readonly theme?: ThemePreference;
  readonly locale?: LocaleCode;
  readonly showBrandBar?: boolean;
  readonly rbacScope?: string;
  readonly className?: string;
  readonly livekitUrl?: string;
  readonly token?: string;
  readonly onDisconnected?: () => void;
  readonly onConnectionError?: (error: Error) => void;
}
