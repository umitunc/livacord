import type { PrismaClient } from '@prisma/client';
import type { Logger } from 'pino';
import { ListRoomMembersUseCase } from '@application/useCases/moderation/ListRoomMembersUseCase';
import { RemoveRoomMemberUseCase } from '@application/useCases/moderation/RemoveRoomMemberUseCase';
import { UpsertRoomMemberUseCase } from '@application/useCases/moderation/UpsertRoomMemberUseCase';
import { CreateRoomUseCase } from '@application/useCases/rooms/CreateRoomUseCase';
import { DeleteRoomUseCase } from '@application/useCases/rooms/DeleteRoomUseCase';
import { GetRoomUseCase } from '@application/useCases/rooms/GetRoomUseCase';
import { ListAccessibleRoomsUseCase } from '@application/useCases/rooms/ListAccessibleRoomsUseCase';
import { UpdateRoomUseCase } from '@application/useCases/rooms/UpdateRoomUseCase';
import type { AuthResolverPort } from '@domain/ports/AuthResolverPort';
import type { RoomRepositoryPort } from '@domain/ports/RoomRepositoryPort';
import { JwtBearerAuthAdapter } from '@infrastructure/auth/JwtBearerAuthAdapter';
import type { EnvConfig } from '@infrastructure/config/env';
import { createLogger } from '@infrastructure/config/logger';
import { createPrismaClient } from '@infrastructure/database/prismaClient';
import { PrismaRoomRepository } from '@infrastructure/repositories/PrismaRoomRepository';
import { HealthController } from '@presentation/controllers/HealthController';
import { RoomController } from '@presentation/controllers/RoomController';
import { RoomMemberController } from '@presentation/controllers/RoomMemberController';

export interface AppContainer {
  readonly env: EnvConfig;
  readonly logger: Logger;
  readonly prisma?: PrismaClient;
  readonly authResolver: AuthResolverPort;
  readonly roomRepository: RoomRepositoryPort;
  readonly healthController: HealthController;
  readonly roomController: RoomController;
  readonly roomMemberController: RoomMemberController;
}

export interface CreateContainerOverrides {
  readonly prisma?: PrismaClient;
  readonly roomRepository?: RoomRepositoryPort;
  readonly authResolver?: AuthResolverPort;
  readonly logger?: Logger;
}

export function createContainer(
  env: EnvConfig,
  overrides: CreateContainerOverrides = {},
): AppContainer {
  const logger = overrides.logger ?? createLogger(env);
  const prisma =
    overrides.roomRepository !== undefined
      ? overrides.prisma
      : (overrides.prisma ?? createPrismaClient(env));
  const roomRepository = overrides.roomRepository ?? new PrismaRoomRepository(prisma!);
  const authResolver = overrides.authResolver ?? new JwtBearerAuthAdapter(env.JWT_SECRET);

  const listAccessibleRoomsUseCase = new ListAccessibleRoomsUseCase(roomRepository);
  const getRoomUseCase = new GetRoomUseCase(roomRepository);
  const createRoomUseCase = new CreateRoomUseCase(roomRepository);
  const updateRoomUseCase = new UpdateRoomUseCase(roomRepository);
  const deleteRoomUseCase = new DeleteRoomUseCase(roomRepository);
  const listRoomMembersUseCase = new ListRoomMembersUseCase(roomRepository);
  const upsertRoomMemberUseCase = new UpsertRoomMemberUseCase(roomRepository);
  const removeRoomMemberUseCase = new RemoveRoomMemberUseCase(roomRepository);

  return {
    env,
    logger,
    prisma,
    authResolver,
    roomRepository,
    healthController: new HealthController(),
    roomController: new RoomController(
      listAccessibleRoomsUseCase,
      getRoomUseCase,
      createRoomUseCase,
      updateRoomUseCase,
      deleteRoomUseCase,
    ),
    roomMemberController: new RoomMemberController(
      listRoomMembersUseCase,
      upsertRoomMemberUseCase,
      removeRoomMemberUseCase,
    ),
  };
}
