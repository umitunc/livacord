import { Lock, UserX } from 'lucide-react';
import { Button, Modal } from 'truncgil-uxigl/core';
import { useTranslation } from '@presentation/hooks/useTranslation';

export type PendingModerationConfirmation =
  | { readonly kind: 'remove'; readonly participantName: string }
  | { readonly kind: 'lock' };

export interface ModerationConfirmModalProps {
  readonly pending: PendingModerationConfirmation | null;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function ModerationConfirmModal({
  pending,
  onCancel,
  onConfirm,
}: ModerationConfirmModalProps) {
  const { t } = useTranslation();

  if (!pending) {
    return null;
  }

  const isRemove = pending.kind === 'remove';
  const title = isRemove
    ? t('moderation.confirm.removeTitle')
    : t('moderation.confirm.lockTitle');
  const subtitle = isRemove
    ? t('moderation.confirm.removeSubtitle', { name: pending.participantName })
    : t('moderation.confirm.lockSubtitle');
  const body = isRemove
    ? t('moderation.confirm.removeBody', { name: pending.participantName })
    : t('moderation.confirm.lockBody');
  const confirmLabel = isRemove
    ? t('moderation.confirm.removeConfirm')
    : t('moderation.confirm.lockConfirm');

  return (
    <Modal
      open
      onClose={onCancel}
      size="sm"
      variant={isRemove ? 'danger' : 'confirm'}
      tone={isRemove ? 'danger' : 'secondary'}
      title={title}
      subtitle={subtitle}
      icon={
        isRemove ? <UserX size={18} aria-hidden="true" /> : <Lock size={18} aria-hidden="true" />
      }
      closeOnBackdrop
      closeOnEscape
      footer={
        <div className="lc-moderation-confirm__actions">
          <Button type="button" variant="ghost" size="sm" pill onClick={onCancel}>
            {t('moderation.confirm.cancel')}
          </Button>
          <Button
            type="button"
            variant={isRemove ? 'danger' : 'filled'}
            size="sm"
            pill
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="lc-moderation-confirm__body">{body}</p>
    </Modal>
  );
}
