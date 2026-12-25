import type {
  ModerationDecision,
  ParticipantModerationAction,
} from '@domain/entities/ModerationAction';
import type { Participant } from '@domain/entities/Participant';

/**
 * Evaluates whether `actor` is allowed to run a moderation action on `target`.
 * Mirrors server-side RBAC expectations in the UI; the backend still enforces
 * authoritative authorization on `/api/workspace/rooms/:slug/moderate`.
 */
export function canModerateParticipant(
  actor: Pick<Participant, 'id' | 'isAdmin'>,
  target: Pick<Participant, 'id' | 'isAdmin'>,
  action: ParticipantModerationAction,
): ModerationDecision {
  if (!actor.isAdmin) {
    return { allowed: false, reason: 'not-admin' };
  }

  if (actor.id === target.id) {
    return { allowed: false, reason: 'self-target' };
  }

  if (action === 'remove' && target.isAdmin) {
    return { allowed: false, reason: 'target-is-admin' };
  }

  return { allowed: true };
}

export function canLockRoom(actor: Pick<Participant, 'isAdmin'>): boolean {
  return actor.isAdmin;
}
