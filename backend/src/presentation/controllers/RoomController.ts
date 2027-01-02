import type { Request, Response } from 'express';
import type { CreateRoomUseCase } from '@application/useCases/rooms/CreateRoomUseCase';
import type { DeleteRoomUseCase } from '@application/useCases/rooms/DeleteRoomUseCase';
import type { GetRoomUseCase } from '@application/useCases/rooms/GetRoomUseCase';
import type { ListAccessibleRoomsUseCase } from '@application/useCases/rooms/ListAccessibleRoomsUseCase';
import type { UpdateRoomUseCase } from '@application/useCases/rooms/UpdateRoomUseCase';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { sendSuccess } from '@presentation/http/apiResponse';
import {
  createRoomSchema,
  listRoomsQuerySchema,
  roomSlugParamSchema,
  updateRoomSchema,
} from '@presentation/validators/roomSchemas';

function requireUser(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user;
}

export class RoomController {
  constructor(
    private readonly listAccessibleRoomsUseCase: ListAccessibleRoomsUseCase,
    private readonly getRoomUseCase: GetRoomUseCase,
    private readonly createRoomUseCase: CreateRoomUseCase,
    private readonly updateRoomUseCase: UpdateRoomUseCase,
    private readonly deleteRoomUseCase: DeleteRoomUseCase,
  ) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const query = listRoomsQuerySchema.parse(req.query);
    const rooms = await this.listAccessibleRoomsUseCase.execute(user, query.visibility);
    sendSuccess(res, 200, { rooms }, 'Accessible rooms retrieved');
  };

  getBySlug = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const { slug } = roomSlugParamSchema.parse(req.params);
    const result = await this.getRoomUseCase.execute(user, slug);
    sendSuccess(res, 200, result, 'Room details retrieved');
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const body = createRoomSchema.parse(req.body);
    const room = await this.createRoomUseCase.execute(user, body);
    sendSuccess(res, 201, { room }, 'Room created');
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const { slug } = roomSlugParamSchema.parse(req.params);
    const body = updateRoomSchema.parse(req.body);
    const room = await this.updateRoomUseCase.execute(user, slug, body);
    sendSuccess(res, 200, { room }, 'Room updated');
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const { slug } = roomSlugParamSchema.parse(req.params);
    const result = await this.deleteRoomUseCase.execute(user, slug);
    sendSuccess(res, 200, result, 'Room deleted');
  };
}
