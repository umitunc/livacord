import type { RoomKind } from '@domain/entities/Room';
import type {
  CreateRoomInput,
  CreateRoomType,
  CreateRoomValidationError,
} from '@domain/entities/RoomMember';

export const MIN_ROOM_NAME_LENGTH = 2;
export const MAX_ROOM_NAME_LENGTH = 48;

const ROOM_NAME_PATTERN = /^[\p{L}\p{N} _-]+$/u;

export function normalizeRoomName(raw: string): string {
  return raw.trim();
}

export function validateCreateRoomInput(
  input: CreateRoomInput,
): CreateRoomValidationError | null {
  const normalizedName = normalizeRoomName(input.name);

  if (normalizedName.length === 0) {
    return 'emptyName';
  }
  if (normalizedName.length < MIN_ROOM_NAME_LENGTH) {
    return 'nameTooShort';
  }
  if (normalizedName.length > MAX_ROOM_NAME_LENGTH) {
    return 'nameTooLong';
  }
  if (!ROOM_NAME_PATTERN.test(normalizedName)) {
    return 'invalidNameFormat';
  }
  if (input.visibility === 'private' && input.allowedRoles.length === 0) {
    return 'missingAllowedRoles';
  }

  return null;
}

export function mapCreateRoomTypeToKind(type: CreateRoomType): RoomKind {
  switch (type) {
    case 'voice_video':
      return 'video';
    case 'text':
      return 'text';
    case 'p2p':
      return 'p2p';
  }
}
