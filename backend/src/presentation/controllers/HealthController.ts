import type { Request, Response } from 'express';
import { sendSuccess } from '@presentation/http/apiResponse';

export class HealthController {
  check = (_req: Request, res: Response): void => {
    sendSuccess(
      res,
      200,
      {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
      },
      'Service is healthy',
    );
  };
}
