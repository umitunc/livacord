import { Router } from 'express';
import type { HealthController } from '@presentation/controllers/HealthController';

export function createHealthRouter(controller: HealthController): Router {
  const router = Router();
  router.get('/health', controller.check);
  return router;
}
