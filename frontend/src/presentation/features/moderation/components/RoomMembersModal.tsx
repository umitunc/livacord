import { type FormEvent, useCallback, useMemo, useState } from 'react';
import { Globe, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Input,
  Modal,
  Select,
  type SelectOptionItem,
} from 'truncgil-uxigl/core';
import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import {
  AVAILABLE_RBAC_ROLES,
  canChangeMemberRole,
  canRemoveRoomMember,
  type RbacRoleId,
} from '@domain/utils/rbacRoomPolicy';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { RoomMemberRow } from './RoomMemberRow';

export interface RoomMembersModalProps {
  readonly open: boolean;
  readonly roomName: string;
  readonly isPrivate: boolean;
  readonly allowedRoles?: readonly string[];
  readonly members: readonly RoomMember[];
  readonly onClose: () => void;
  readonly onAddMember: (displayName: string, email: string, role: RoomMemberRole) => void;
  readonly onChangeRole: (memberId: string, nextRole: RoomMemberRole) => void;
  readonly onRemoveMember: (memberId: string) => void;
}

const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RBAC_ROLE_KEYS: Record<RbacRoleId, TranslationKey> = {
  admin: 'moderation.roles.admin',
  mentor: 'moderation.roles.mentor',
  frontend: 'moderation.roles.frontend',
  devops: 'moderation.roles.devops',
};

function isKnownRbacRole(role: string): role is RbacRoleId {
  return (AVAILABLE_RBAC_ROLES as readonly string[]).includes(role);
}

export function RoomMembersModal({
  open,
  roomName,
  isPrivate,
  allowedRoles,
  members,
  onClose,
  onAddMember,
  onChangeRole,
  onRemoveMember,
}: RoomMembersModalProps) {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<RoomMemberRole>('member');
  const [formError, setFormError] = useState<string | null>(null);
  const [policyWarning, setPolicyWarning] = useState<string | null>(null);

  const roleOptions = useMemo<SelectOptionItem[]>(
    () => [
      { value: 'admin', label: t('moderation.memberRoles.admin') },
      { value: 'moderator', label: t('moderation.memberRoles.moderator') },
      { value: 'member', label: t('moderation.memberRoles.member') },
    ],
    [t],
  );

  const handleClose = useCallback(() => {
    setFormError(null);
    setPolicyWarning(null);
    onClose();
  }, [onClose]);

  const handleAddSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedName = displayName.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (trimmedName.length < 2 || !SIMPLE_EMAIL_PATTERN.test(normalizedEmail)) {
        setFormError(t('moderation.members.error.invalidMember'));
        return;
      }
      if (members.some((member) => member.email.toLowerCase() === normalizedEmail)) {
        setFormError(t('moderation.members.error.duplicateEmail'));
        return;
      }

      onAddMember(trimmedName, normalizedEmail, role);
      setDisplayName('');
      setEmail('');
      setRole('member');
      setFormError(null);
      setPolicyWarning(null);
    },
    [displayName, email, members, onAddMember, role, t],
  );

  const handleMemberRoleSelect = useCallback(
    (memberId: string, nextValue: string) => {
      const nextRole = nextValue as RoomMemberRole;
      if (!canChangeMemberRole(members, memberId, nextRole)) {
        setPolicyWarning(t('moderation.members.lastAdminDemoteBlocked'));
        return;
      }
      setPolicyWarning(null);
      onChangeRole(memberId, nextRole);
    },
    [members, onChangeRole, t],
  );

  const handleMemberRemove = useCallback(
    (memberId: string) => {
      if (!canRemoveRoomMember(members, memberId)) {
        setPolicyWarning(t('moderation.members.lastAdminRemoveBlocked'));
        return;
      }
      setPolicyWarning(null);
      onRemoveMember(memberId);
    },
    [members, onRemoveMember, t],
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      closeOnBackdrop={true}
      closeOnEscape={true}
      className="lc-members-modal"
      title={t('moderation.members.title')}
      subtitle={t('moderation.members.subtitle', { room: roomName, count: members.length })}
      icon={<ShieldCheck size={20} aria-hidden="true" />}
      footer={
        <div className="lc-members-modal__footer">
          <Button type="button" variant="tonal" onClick={handleClose}>
            {t('moderation.members.close')}
          </Button>
        </div>
      }
    >
      <div className="lc-members-modal__body">
        <div className="lc-members-modal__meta">
          <Badge
            variant="tonal"
            tone={isPrivate ? 'secondary' : 'primary'}
            pill
            size="sm"
            leadingIcon={
              isPrivate ? <Lock size={12} aria-hidden="true" /> : <Globe size={12} aria-hidden="true" />
            }
          >
            {isPrivate
              ? t('moderation.createRoom.visibilityPrivateTitle')
              : t('moderation.createRoom.visibilityPublicTitle')}
          </Badge>
          {isPrivate && allowedRoles && allowedRoles.length > 0 ? (
            <div className="lc-members-modal__roles">
              <span className="lc-members-modal__roles-label">
                {t('moderation.members.allowedRolesPrefix')}:
              </span>
              {allowedRoles.map((roleId) => (
                <Badge key={roleId} variant="outlined" tone="info" pill size="xs">
                  {isKnownRbacRole(roleId) ? t(RBAC_ROLE_KEYS[roleId]) : roleId}
                </Badge>
              ))}
            </div>
          ) : null}
        </div>

        <form className="lc-members-add" onSubmit={handleAddSubmit} noValidate>
          <Input
            size="sm"
            value={displayName}
            onChange={(next) => { setDisplayName(next); setFormError(null); }}
            placeholder={t('moderation.members.namePlaceholder')}
            aria-label={t('moderation.members.namePlaceholder')}
          />
          <Input
            size="sm"
            type="email"
            value={email}
            onChange={(next) => { setEmail(next); setFormError(null); }}
            placeholder={t('moderation.members.emailPlaceholder')}
            aria-label={t('moderation.members.emailPlaceholder')}
          />
          <Select
            size="sm"
            value={role}
            onChange={(next) => setRole(next as RoomMemberRole)}
            options={roleOptions}
          />
          <Button type="submit" size="sm" variant="filled" leadingIcon={<UserPlus size={14} aria-hidden="true" />}>
            {t('moderation.members.addButton')}
          </Button>
        </form>

        {formError ? <Alert tone="danger" variant="tonal" title={formError} /> : null}
        {policyWarning ? (
          <Alert
            tone="warning"
            variant="tonal"
            title={t('moderation.members.lastAdminAlertTitle')}
            description={policyWarning}
            dismissible
            onDismiss={() => setPolicyWarning(null)}
          />
        ) : null}

        {members.length === 0 ? (
          <p className="lc-members-list__empty">{t('moderation.members.emptyList')}</p>
        ) : (
          <ul className="lc-members-list">
            {members.map((member) => (
              <RoomMemberRow
                key={member.id}
                member={member}
                allMembers={members}
                roleOptions={roleOptions}
                onChangeRole={handleMemberRoleSelect}
                onRemove={handleMemberRemove}
              />
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
