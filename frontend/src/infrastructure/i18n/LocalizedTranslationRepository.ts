import type { TranslationDictionary } from '@application/dtos/TranslationDictionary';
import type { LocaleCode } from '@domain/entities/Preferences';
import type { TranslationRepositoryPort } from '@domain/ports/TranslationRepositoryPort';
import { authMessagesEn } from './auth.en';
import { authMessagesTr } from './auth.tr';
import { commonMessagesEn } from './common.en';
import { commonMessagesTr } from './common.tr';
import { directCallMessagesEn } from './directCall.en';
import { directCallMessagesTr } from './directCall.tr';
import { moderationMessagesEn } from './moderation.en';
import { moderationMessagesTr } from './moderation.tr';
import { workspaceMessagesEn } from './workspace.en';
import { workspaceMessagesTr } from './workspace.tr';

const trDictionary: TranslationDictionary = {
  ...commonMessagesTr,
  ...workspaceMessagesTr,
  ...moderationMessagesTr,
  ...directCallMessagesTr,
  ...authMessagesTr,
};

const enDictionary: TranslationDictionary = {
  ...commonMessagesEn,
  ...workspaceMessagesEn,
  ...moderationMessagesEn,
  ...directCallMessagesEn,
  ...authMessagesEn,
};

export class LocalizedTranslationRepository
  implements TranslationRepositoryPort<TranslationDictionary>
{
  getDictionary(locale: LocaleCode): TranslationDictionary {
    return locale === 'en' ? enDictionary : trDictionary;
  }
}
