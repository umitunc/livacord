import { z } from 'zod';

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,63}$/;

export const roomSlugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(SLUG_REGEX, 'Slug must be 2-64 lowercase alphanumeric or hyphen characters'),
});

export const listRoomsQuerySchema = z.object({
  visibility: z.enum(['public', 'private']).optional(),
});

export const createRoomSchema = z
  .object({
    name: z.string().trim().min(2, 'Room name must be at least 2 characters').max(80),
    slug: z
      .string()
      .trim()
      .regex(SLUG_REGEX, 'Slug must be 2-64 lowercase alphanumeric or hyphen characters')
      .optional(),
    type: z.enum(['voice_video', 'text', 'p2p']),
    visibility: z.enum(['public', 'private']),
    allowedRoles: z.array(z.string().trim().min(1)).optional(),
    peerUserId: z.string().trim().min(1).max(128).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.visibility === 'private' &&
      data.type !== 'p2p' &&
      (!data.allowedRoles || data.allowedRoles.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['allowedRoles'],
        message: 'Private rooms must specify at least one allowed role',
      });
    }
  });

export const updateRoomSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    visibility: z.enum(['public', 'private']).optional(),
    allowedRoles: z.array(z.string().trim().min(1)).optional(),
    isLocked: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
