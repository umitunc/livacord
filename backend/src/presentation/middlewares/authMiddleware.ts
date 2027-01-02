import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedUser } from '@domain/entities/AuthenticatedUser';
import { UnauthorizedError } from '@domain/errors/DomainError';
import type { AuthResolverPort } from '@domain/ports/AuthResolverPort';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function createAuthMiddleware(authResolver: AuthResolverPort) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new UnauthorizedError('Missing or malformed Authorization Bearer header'));
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (token.length === 0) {
      next(new UnauthorizedError('Bearer token is missing'));
      return;
    }

    try {
      req.user = await authResolver.resolveFromBearerToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}
