import { Trash2 } from 'lucide-react';
import { Avatar, Button, Select, type SelectOptionItem } from 'truncgil-uxigl/core';
import type { RoomMember, RoomMemberRole } from '@domain/entities/RoomMember';
import { canChangeMemberRole, canRemoveRoomMember } from '@domain/utils/rbacRoomPolicy';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface RoomMemberRowProps {
  readonly member: RoomMember;
  readonly allMembers: readonly RoomMember[];
  readonly roleOptions: readonly SelectOptionItem[];
  readonly onChangeRole: (memberId: string, nextRole: string) => void;
  readonly onRemove: (memberId: string) => void;
}

export function RoomMemberRow({
  member,
  allMembers,
  roleOptions,
  onChangeRole,
  onRemove,
}: RoomMemberRowProps) {
  const { t } = useTranslation();
  const canRemove = canRemoveRoomMember(allMembers, member.id);
  const memberRoleOptions = roleOptions.map((option) => ({
    ...option,
    disabled: !canChangeMemberRole(allMembers, member.id, option.value as RoomMemberRole),
  }));

  return (
    <li className="lc-members-list__row">
      <div className="lc-members-list__identity">
        <Avatar name={member.displayName} status={member.presence} size="sm" />
        <div className="lc-members-list__text">
          <span className="lc-members-list__name">{member.displayName}</span>
          <span className="lc-members-list__email">{member.email}</span>
        </div>
      </div>
      <div className="lc-members-list__controls">
        <Select
          size="xs"
          value={member.role}
          onChange={(next) => onChangeRole(member.id, next)}
          options={memberRoleOptions}
        />
        <Button
          type="button"
          size="xs"
          variant="ghost"
          iconOnly
          disabled={!canRemove}
          aria-label={t('moderation.members.removeButton')}
          title={
            canRemove
              ? t('moderation.members.removeButton')
              : t('moderation.members.lastAdminRemoveBlocked')
          }
          onClick={() => onRemove(member.id)}
        >
          <Trash2 size={14} aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
