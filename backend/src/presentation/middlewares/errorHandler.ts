import type { ErrorRequestHandler } from 'express';
import type { Logger } from 'pino';
import { ZodError } from 'zod';
import { DomainError, type DomainErrorCode } from '@domain/errors/DomainError';
import type { EnvConfig } from '@infrastructure/config/env';
import { sendError } from '@presentation/http/apiResponse';

const DOMAIN_STATUS_MAP: Record<DomainErrorCode, number> = {
  UNAUTHORIZED: 401,
  ROOM_FORBIDDEN: 403,
  ROOM_NOT_FOUND: 404,
  MEMBER_NOT_FOUND: 404,
  ROOM_SLUG_CONFLICT: 409,
  VALIDATION_ERROR: 422,
  LAST_ADMIN_PROTECTED: 422,
};

function isMalformedJsonError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as { status?: unknown }).status === 400
  );
}

export function createErrorHandler(
  env: Pick<EnvConfig, 'NODE_ENV'>,
  logger: Logger,
): ErrorRequestHandler {
  return (error: unknown, _req, res, _next) => {
    if (error instanceof DomainError) {
      const statusCode = DOMAIN_STATUS_MAP[error.code];
      sendError(res, statusCode, error.code, error.message, error.details);
      return;
    }

    if (error instanceof ZodError) {
      const details = error.issues.map(
        (issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`,
      );
      sendError(res, 422, 'VALIDATION_ERROR', 'Request validation failed', details);
      return;
    }

    if (isMalformedJsonError(error)) {
      sendError(res, 400, 'INVALID_JSON', 'Malformed JSON request body');
      return;
    }

    logger.error({ err: error }, 'Unhandled server error');
    const message =
      env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : error instanceof Error
          ? error.message
          : 'An unexpected error occurred';

    sendError(res, 500, 'INTERNAL_SERVER_ERROR', message);
  };
}
