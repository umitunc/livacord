import { createContext } from 'react';
import type {
  TranslationDictionary,
  TranslationKey,
} from '@application/dtos/TranslationDictionary';
import type { HostSession } from '@domain/entities/HostSession';
import type { LocaleCode, ThemeMode } from '@domain/entities/Preferences';
import type { HostAuthBridgePort } from '@domain/ports/HostAuthBridgePort';
import type { AppContainer } from '@infrastructure/di/container';
import type { TranslationParams } from '@infrastructure/i18n/interpolateMessage';

export interface WorkspaceContextValue {
  readonly theme: ThemeMode;
  readonly toggleTheme: () => void;
  readonly setTheme: (next: ThemeMode) => void;
  readonly locale: LocaleCode;
  readonly switchLocale: (next: LocaleCode) => void;
  readonly toggleLocale: () => void;
  readonly dictionary: TranslationDictionary;
  readonly t: (key: TranslationKey, params?: TranslationParams) => string;
  readonly livekitUrl?: string;
  readonly livekitToken?: string;
  readonly onRoomDisconnected?: () => void;
  readonly onConnectionError?: (error: Error) => void;
  readonly apiBaseUrl?: string;
  readonly isEmbedded: boolean;
  readonly hostUser?: HostSession;
  readonly authAdapter?: HostAuthBridgePort;
  readonly container: AppContainer;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);
