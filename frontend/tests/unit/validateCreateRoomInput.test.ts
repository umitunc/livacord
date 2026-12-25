import { describe, expect, it } from 'vitest';
import type { CreateRoomInput } from '@domain/entities/RoomMember';
import {
  MAX_ROOM_NAME_LENGTH,
  mapCreateRoomTypeToKind,
  normalizeRoomName,
  validateCreateRoomInput,
} from '@domain/utils/validateCreateRoomInput';

function makeInput(overrides: Partial<CreateRoomInput> = {}): CreateRoomInput {
  return {
    name: 'mimari-inceleme',
    type: 'voice_video',
    visibility: 'private',
    allowedRoles: ['admin', 'mentor'],
    ...overrides,
  };
}

describe('normalizeRoomName', () => {
  it('trims leading and trailing whitespace while preserving inner spaces', () => {
    expect(normalizeRoomName('  Mimari İnceleme  ')).toBe('Mimari İnceleme');
    expect(normalizeRoomName('\t\n  ')).toBe('');
  });
});

describe('validateCreateRoomInput', () => {
  it('returns emptyName for blank or whitespace-only names', () => {
    expect(validateCreateRoomInput(makeInput({ name: '' }))).toBe('emptyName');
    expect(validateCreateRoomInput(makeInput({ name: '   ' }))).toBe('emptyName');
  });

  it('returns nameTooShort for names shorter than 2 characters after trimming', () => {
    expect(validateCreateRoomInput(makeInput({ name: 'a' }))).toBe('nameTooShort');
    expect(validateCreateRoomInput(makeInput({ name: '  ö  ' }))).toBe('nameTooShort');
  });

  it('returns nameTooLong when trimmed name exceeds 48 characters', () => {
    const atLimit = 'a'.repeat(MAX_ROOM_NAME_LENGTH);
    const overLimit = 'a'.repeat(MAX_ROOM_NAME_LENGTH + 1);

    expect(validateCreateRoomInput(makeInput({ name: atLimit }))).toBeNull();
    expect(validateCreateRoomInput(makeInput({ name: overLimit }))).toBe('nameTooLong');
  });

  it.each(['room@name', 'sprint/review', 'team!1', 'a.b', 'oda#1', 'line\nbreak'])(
    'returns invalidNameFormat for disallowed characters in "%s"',
    (invalidName) => {
      expect(validateCreateRoomInput(makeInput({ name: invalidName }))).toBe(
        'invalidNameFormat',
      );
    },
  );

  it.each(['mimari-inceleme', 'Ürün Değerlendirme_01', 'Çalışma Odası ĞŞİÖÜç'])(
    'accepts valid names including Turkish letters: "%s"',
    (validName) => {
      expect(validateCreateRoomInput(makeInput({ name: validName }))).toBeNull();
    },
  );

  it('requires at least one allowed role for private rooms', () => {
    expect(
      validateCreateRoomInput(makeInput({ visibility: 'private', allowedRoles: [] })),
    ).toBe('missingAllowedRoles');
  });

  it('allows empty allowedRoles when visibility is public', () => {
    expect(
      validateCreateRoomInput(makeInput({ visibility: 'public', allowedRoles: [] })),
    ).toBeNull();
  });
});

describe('mapCreateRoomTypeToKind', () => {
  it('maps each CreateRoomType to its corresponding RoomKind', () => {
    expect(mapCreateRoomTypeToKind('voice_video')).toBe('video');
    expect(mapCreateRoomTypeToKind('text')).toBe('text');
    expect(mapCreateRoomTypeToKind('p2p')).toBe('p2p');
  });
});
