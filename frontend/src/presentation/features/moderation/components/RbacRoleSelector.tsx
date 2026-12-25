import { Check, Circle } from 'lucide-react';
import { Chip, type SemanticTone } from 'truncgil-uxigl/core';
import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import { AVAILABLE_RBAC_ROLES, type RbacRoleId } from '@domain/utils/rbacRoomPolicy';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface RbacRoleSelectorProps {
  readonly selectedRoles: readonly string[];
  readonly onToggleRole: (role: string) => void;
  readonly errorText?: string;
  readonly disabled?: boolean;
}

const ROLE_LABEL_KEYS: Record<RbacRoleId, TranslationKey> = {
  admin: 'moderation.roles.admin',
  mentor: 'moderation.roles.mentor',
  frontend: 'moderation.roles.frontend',
  devops: 'moderation.roles.devops',
};

const ROLE_TONES: Record<RbacRoleId, SemanticTone> = {
  admin: 'primary',
  mentor: 'secondary',
  frontend: 'info',
  devops: 'info',
};

export function RbacRoleSelector({
  selectedRoles,
  onToggleRole,
  errorText,
  disabled = false,
}: RbacRoleSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="lc-rbac-selector">
      <div
        role="group"
        aria-label={t('moderation.createRoom.allowedRolesLabel')}
        className="lc-rbac-selector__list"
      >
        {AVAILABLE_RBAC_ROLES.map((role) => {
          const isSelected = selectedRoles.includes(role);
          const chipClass = [
            'lc-rbac-chip',
            `lc-rbac-chip--${role}`,
            isSelected ? 'lc-rbac-chip--selected' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <Chip
              key={role}
              pill
              size="sm"
              selected={isSelected}
              disabled={disabled}
              variant={isSelected ? 'tonal' : 'outlined'}
              tone={ROLE_TONES[role]}
              className={chipClass}
              leadingIcon={
                isSelected ? (
                  <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  <Circle size={13} strokeWidth={1.8} aria-hidden="true" />
                )
              }
              onClick={() => onToggleRole(role)}
            >
              {t(ROLE_LABEL_KEYS[role])}
            </Chip>
          );
        })}
      </div>

      {errorText ? (
        <p className="lc-rbac-selector__error" role="alert">
          {errorText}
        </p>
      ) : null}
    </div>
  );
}
