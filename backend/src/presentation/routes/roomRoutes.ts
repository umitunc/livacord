import { Router } from 'express';
import type { AuthResolverPort } from '@domain/ports/AuthResolverPort';
import type { RoomController } from '@presentation/controllers/RoomController';
import type { RoomMemberController } from '@presentation/controllers/RoomMemberController';
import { createAuthMiddleware } from '@presentation/middlewares/authMiddleware';

export function createRoomRouter(
  authResolver: AuthResolverPort,
  roomController: RoomController,
  roomMemberController: RoomMemberController,
): Router {
  const router = Router();
  router.use(createAuthMiddleware(authResolver));

  router.get('/rooms', roomController.list);
  router.post('/rooms', roomController.create);
  router.get('/rooms/:slug', roomController.getBySlug);
  router.patch('/rooms/:slug', roomController.update);
  router.delete('/rooms/:slug', roomController.remove);

  router.get('/rooms/:slug/members', roomMemberController.list);
  router.put('/rooms/:slug/members', roomMemberController.upsert);
  router.delete('/rooms/:slug/members/:userId', roomMemberController.remove);

  return router;
}
