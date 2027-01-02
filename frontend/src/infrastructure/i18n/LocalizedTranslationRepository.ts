import type { TranslationDictionary } from '@application/dtos/TranslationDictionary';
import type { LocaleCode } from '@domain/entities/Preferences';
import type { TranslationRepositoryPort } from '@domain/ports/TranslationRepositoryPort';
import { authMessagesEn } from './auth.en';
import { authMessagesTr } from './auth.tr';
import { chatMessagesEn } from './chat.en';
import { chatMessagesTr } from './chat.tr';
import { commonMessagesEn } from './common.en';
import { commonMessagesTr } from './common.tr';
import { directCallMessagesEn } from './directCall.en';
import { directCallMessagesTr } from './directCall.tr';
import { embeddedMessagesEn } from './embedded.en';
import { embeddedMessagesTr } from './embedded.tr';
import { livekitMessagesEn } from './livekit.en';
import { livekitMessagesTr } from './livekit.tr';
import { moderationMessagesEn } from './moderation.en';
import { moderationMessagesTr } from './moderation.tr';
import { roomAccessMessagesEn } from './roomAccess.en';
import { roomAccessMessagesTr } from './roomAccess.tr';
import { workspaceMessagesEn } from './workspace.en';
import { workspaceMessagesTr } from './workspace.tr';

const trDictionary: TranslationDictionary = {
  ...commonMessagesTr,
  ...workspaceMessagesTr,
  ...moderationMessagesTr,
  ...roomAccessMessagesTr,
  ...directCallMessagesTr,
  ...authMessagesTr,
  ...chatMessagesTr,
  ...embeddedMessagesTr,
  ...livekitMessagesTr,
};

const enDictionary: TranslationDictionary = {
  ...commonMessagesEn,
  ...workspaceMessagesEn,
  ...moderationMessagesEn,
  ...roomAccessMessagesEn,
  ...directCallMessagesEn,
  ...authMessagesEn,
  ...chatMessagesEn,
  ...embeddedMessagesEn,
  ...livekitMessagesEn,
};

export class LocalizedTranslationRepository
  implements TranslationRepositoryPort<TranslationDictionary>
{
  getDictionary(locale: LocaleCode): TranslationDictionary {
    return locale === 'en' ? enDictionary : trDictionary;
  }
}
