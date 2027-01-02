import { z } from 'zod';

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,63}$/;

export const upsertRoomMemberSchema = z.object({
  externalUserId: z
    .string()
    .trim()
    .min(1, 'externalUserId is required')
    .max(128, 'externalUserId must be at most 128 characters'),
  role: z.enum(['admin', 'moderator', 'member']),
});

export const memberParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(SLUG_REGEX, 'Slug must be 2-64 lowercase alphanumeric or hyphen characters'),
  userId: z
    .string()
    .trim()
    .min(1, 'userId is required')
    .max(128, 'userId must be at most 128 characters'),
});
