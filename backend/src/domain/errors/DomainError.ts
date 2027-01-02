export type DomainErrorCode =
  | 'UNAUTHORIZED'
  | 'ROOM_FORBIDDEN'
  | 'ROOM_NOT_FOUND'
  | 'MEMBER_NOT_FOUND'
  | 'ROOM_SLUG_CONFLICT'
  | 'VALIDATION_ERROR'
  | 'LAST_ADMIN_PROTECTED';

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
    readonly details?: readonly string[],
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = 'Authentication is required') {
    super('UNAUTHORIZED', message);
  }
}

export class ForbiddenRoomAccessError extends DomainError {
  constructor(message = 'You do not have permission to access this room') {
    super('ROOM_FORBIDDEN', message);
  }
}

export class RoomNotFoundError extends DomainError {
  constructor(slug: string) {
    super('ROOM_NOT_FOUND', `Room not found: ${slug}`);
  }
}

export class MemberNotFoundError extends DomainError {
  constructor(userId: string) {
    super('MEMBER_NOT_FOUND', `Room member not found: ${userId}`);
  }
}

export class RoomSlugConflictError extends DomainError {
  constructor(slug: string) {
    super('ROOM_SLUG_CONFLICT', `A room with slug "${slug}" already exists`);
  }
}

export class DomainValidationError extends DomainError {
  constructor(
    message: string,
    code: 'VALIDATION_ERROR' | 'LAST_ADMIN_PROTECTED' = 'VALIDATION_ERROR',
    details?: readonly string[],
  ) {
    super(code, message, details);
  }
}
