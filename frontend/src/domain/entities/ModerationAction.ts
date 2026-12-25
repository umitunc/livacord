export type ParticipantModerationAction = 'mute' | 'disable-camera' | 'remove';

export type ModerationActionType = ParticipantModerationAction | 'lock-room';

export type ModerationDenialReason = 'not-admin' | 'self-target' | 'target-is-admin';

export type ModerationDecision =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly reason: ModerationDenialReason };
