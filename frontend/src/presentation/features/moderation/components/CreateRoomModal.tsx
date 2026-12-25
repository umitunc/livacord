import { type FormEvent, useCallback, useMemo, useState } from 'react';
import { Hash, Lock } from 'lucide-react';
import { Button, Input, Modal, SegmentedControl, type SegmentedOption } from 'truncgil-uxigl/core';
import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import type { RoomVisibility } from '@domain/entities/Room';
import type {
  CreateRoomInput,
  CreateRoomType,
  CreateRoomValidationError,
} from '@domain/entities/RoomMember';
import { toggleAllowedRole } from '@domain/utils/rbacRoomPolicy';
import {
  MAX_ROOM_NAME_LENGTH,
  validateCreateRoomInput,
} from '@domain/utils/validateCreateRoomInput';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { RbacRoleSelector } from './RbacRoleSelector';
import { RoomVisibilitySelector } from './RoomVisibilitySelector';

export interface CreateRoomModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onCreateRoom: (input: CreateRoomInput) => void;
}

const DEFAULT_ALLOWED_ROLES: readonly string[] = ['admin', 'mentor'];

const VALIDATION_ERROR_KEYS: Record<CreateRoomValidationError, TranslationKey> = {
  emptyName: 'moderation.createRoom.error.emptyName',
  nameTooShort: 'moderation.createRoom.error.nameTooShort',
  nameTooLong: 'moderation.createRoom.error.nameTooLong',
  invalidNameFormat: 'moderation.createRoom.error.invalidNameFormat',
  missingAllowedRoles: 'moderation.createRoom.error.missingAllowedRoles',
};

export function CreateRoomModal({ open, onClose, onCreateRoom }: CreateRoomModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [type, setType] = useState<CreateRoomType>('voice_video');
  const [visibility, setVisibility] = useState<RoomVisibility>('private');
  const [allowedRoles, setAllowedRoles] = useState<string[]>([...DEFAULT_ALLOWED_ROLES]);
  const [validationError, setValidationError] = useState<CreateRoomValidationError | null>(null);

  const resetForm = useCallback(() => {
    setName('');
    setType('voice_video');
    setVisibility('private');
    setAllowedRoles([...DEFAULT_ALLOWED_ROLES]);
    setValidationError(null);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const typeOptions = useMemo<SegmentedOption<CreateRoomType>[]>(
    () => [
      { value: 'voice_video', label: t('moderation.createRoom.typeVoiceVideo') },
      { value: 'text', label: t('moderation.createRoom.typeText') },
      { value: 'p2p', label: t('moderation.createRoom.typeP2p') },
    ],
    [t],
  );

  const handleNameChange = useCallback((nextValue: string) => {
    setName(nextValue);
    setValidationError((prev) => (prev && prev !== 'missingAllowedRoles' ? null : prev));
  }, []);

  const handleVisibilityChange = useCallback((next: RoomVisibility) => {
    setVisibility(next);
    if (next === 'public') {
      setValidationError((prev) => (prev === 'missingAllowedRoles' ? null : prev));
    }
  }, []);

  const handleToggleRole = useCallback((role: string) => {
    setAllowedRoles((prev) => toggleAllowedRole(prev, role));
    setValidationError((prev) => (prev === 'missingAllowedRoles' ? null : prev));
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const input: CreateRoomInput = { name, type, visibility, allowedRoles };
      const error = validateCreateRoomInput(input);
      if (error) {
        setValidationError(error);
        return;
      }
      onCreateRoom(input);
      resetForm();
      onClose();
    },
    [allowedRoles, name, onClose, onCreateRoom, resetForm, type, visibility],
  );

  const nameErrorText =
    validationError && validationError !== 'missingAllowedRoles'
      ? t(VALIDATION_ERROR_KEYS[validationError])
      : undefined;
  const rolesErrorText =
    validationError === 'missingAllowedRoles'
      ? t(VALIDATION_ERROR_KEYS.missingAllowedRoles)
      : undefined;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="md"
      closeOnBackdrop={true}
      closeOnEscape={true}
      className="lc-create-room-modal"
      title={t('moderation.createRoom.title')}
      icon={
        <img src="/assets/logo/livacord-amblem.png" alt="" className="lc-create-room__emblem" />
      }
      footer={
        <div className="lc-create-room__footer">
          <Button type="button" variant="ghost" onClick={handleClose}>
            {t('moderation.createRoom.cancel')}
          </Button>
          <Button
            type="submit"
            form="lc-create-room-form"
            variant="filled"
            className="lc-create-room__submit"
          >
            {t('moderation.createRoom.submit')}
          </Button>
        </div>
      }
    >
      <form id="lc-create-room-form" className="lc-create-room__form" onSubmit={handleSubmit} noValidate>
        <div className="lc-create-room__field">
          <Input
            label={t('moderation.createRoom.nameLabel')}
            placeholder={t('moderation.createRoom.namePlaceholder')}
            value={name}
            onChange={handleNameChange}
            maxLength={MAX_ROOM_NAME_LENGTH}
            autoFocus
            leadingIcon={
              visibility === 'private' ? (
                <Lock size={15} aria-hidden="true" />
              ) : (
                <Hash size={15} aria-hidden="true" />
              )
            }
            validationState={nameErrorText ? 'error' : 'default'}
            errorText={nameErrorText}
          />
        </div>

        <div className="lc-create-room__field">
          <SegmentedControl
            label={t('moderation.createRoom.typeLabel')}
            value={type}
            onChange={setType}
            options={typeOptions}
            fullWidth
          />
        </div>

        <RoomVisibilitySelector value={visibility} onChange={handleVisibilityChange} />

        {visibility === 'private' ? (
          <div className="lc-create-room__field">
            <span className="lc-create-room__label">
              {t('moderation.createRoom.allowedRolesLabel')}
            </span>
            <RbacRoleSelector
              selectedRoles={allowedRoles}
              onToggleRole={handleToggleRole}
              errorText={rolesErrorText}
            />
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
