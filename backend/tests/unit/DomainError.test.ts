import { describe, expect, it } from 'vitest';
import {
  DomainError,
  DomainValidationError,
  ForbiddenRoomAccessError,
  MemberNotFoundError,
  RoomNotFoundError,
  RoomSlugConflictError,
  UnauthorizedError,
} from '@domain/errors/DomainError';

describe('DomainError hierarchy', () => {
  it('assigns expected error codes and names for each subclass', () => {
    const unauthorized = new UnauthorizedError();
    expect(unauthorized).toBeInstanceOf(DomainError);
    expect(unauthorized.code).toBe('UNAUTHORIZED');
    expect(unauthorized.name).toBe('UnauthorizedError');

    const forbidden = new ForbiddenRoomAccessError('Denied');
    expect(forbidden.code).toBe('ROOM_FORBIDDEN');
    expect(forbidden.message).toBe('Denied');

    const roomMissing = new RoomNotFoundError('secret-room');
    expect(roomMissing.code).toBe('ROOM_NOT_FOUND');
    expect(roomMissing.message).toContain('secret-room');

    const memberMissing = new MemberNotFoundError('user-42');
    expect(memberMissing.code).toBe('MEMBER_NOT_FOUND');
    expect(memberMissing.message).toContain('user-42');

    const conflict = new RoomSlugConflictError('general');
    expect(conflict.code).toBe('ROOM_SLUG_CONFLICT');
    expect(conflict.message).toContain('general');

    const validation = new DomainValidationError('Bad input', 'VALIDATION_ERROR', ['field']);
    expect(validation.code).toBe('VALIDATION_ERROR');
    expect(validation.details).toEqual(['field']);

    const lastAdmin = new DomainValidationError('Last admin', 'LAST_ADMIN_PROTECTED');
    expect(lastAdmin.code).toBe('LAST_ADMIN_PROTECTED');
  });
});
