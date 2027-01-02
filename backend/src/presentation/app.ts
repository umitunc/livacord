import cors from 'cors';
import express, { type Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { parseCorsOrigins } from '@infrastructure/config/env';
import type { AppContainer } from '@infrastructure/di/container';
import { sendError } from '@presentation/http/apiResponse';
import { createErrorHandler } from '@presentation/middlewares/errorHandler';
import { createHealthRouter } from '@presentation/routes/healthRoutes';
import { createRoomRouter } from '@presentation/routes/roomRoutes';

export function createApp(container: AppContainer): Express {
  const { env, logger } = container;
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: parseCorsOrigins(env.CORS_ORIGIN),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '256kb' }));
  app.use(pinoHttp({ logger }));
  app.use(
    rateLimit({
      windowMs: 60_000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
      skip: () => env.NODE_ENV === 'test',
    }),
  );

  app.use('/api', createHealthRouter(container.healthController));
  app.use(
    '/api/workspace',
    createRoomRouter(
      container.authResolver,
      container.roomController,
      container.roomMemberController,
    ),
  );

  app.use((_req, res) => {
    sendError(res, 404, 'ROUTE_NOT_FOUND', 'Requested API endpoint does not exist');
  });

  app.use(createErrorHandler(env, logger));
  return app;
}
