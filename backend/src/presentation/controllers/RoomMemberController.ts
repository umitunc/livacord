import type { Request, Response } from 'express';
import type { ListRoomMembersUseCase } from '@application/useCases/moderation/ListRoomMembersUseCase';
import type { RemoveRoomMemberUseCase } from '@application/useCases/moderation/RemoveRoomMemberUseCase';
import type { UpsertRoomMemberUseCase } from '@application/useCases/moderation/UpsertRoomMemberUseCase';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { sendSuccess } from '@presentation/http/apiResponse';
import {
  memberParamSchema,
  upsertRoomMemberSchema,
} from '@presentation/validators/roomMemberSchemas';
import { roomSlugParamSchema } from '@presentation/validators/roomSchemas';

function requireUser(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user;
}

export class RoomMemberController {
  constructor(
    private readonly listRoomMembersUseCase: ListRoomMembersUseCase,
    private readonly upsertRoomMemberUseCase: UpsertRoomMemberUseCase,
    private readonly removeRoomMemberUseCase: RemoveRoomMemberUseCase,
  ) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const { slug } = roomSlugParamSchema.parse(req.params);
    const members = await this.listRoomMembersUseCase.execute(user, slug);
    sendSuccess(res, 200, { members }, 'Room members retrieved');
  };

  upsert = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const { slug } = roomSlugParamSchema.parse(req.params);
    const body = upsertRoomMemberSchema.parse(req.body);
    const member = await this.upsertRoomMemberUseCase.execute(user, slug, body);
    sendSuccess(res, 200, { member }, 'Room member saved');
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const { slug, userId } = memberParamSchema.parse(req.params);
    const result = await this.removeRoomMemberUseCase.execute(user, slug, userId);
    sendSuccess(res, 200, result, 'Room member removed');
  };
}
