import { describe, expect, it } from 'vitest';
import { canLockRoom, canModerateParticipant } from '@domain/utils/canModerate';

const adminActor = { id: 'kerem', isAdmin: true };
const memberActor = { id: 'ahmet', isAdmin: false };
const regularTarget = { id: 'burak', isAdmin: false };
const otherAdmin = { id: 'elif', isAdmin: true };

describe('canModerateParticipant', () => {
  it('denies moderation when actor is not a roomAdmin', () => {
    expect(canModerateParticipant(memberActor, regularTarget, 'mute')).toEqual({
      allowed: false,
      reason: 'not-admin',
    });
    expect(canModerateParticipant(memberActor, regularTarget, 'remove')).toEqual({
      allowed: false,
      reason: 'not-admin',
    });
  });

  it('denies self-targeting moderation actions', () => {
    expect(canModerateParticipant(adminActor, adminActor, 'mute')).toEqual({
      allowed: false,
      reason: 'self-target',
    });
    expect(canModerateParticipant(adminActor, adminActor, 'remove')).toEqual({
      allowed: false,
      reason: 'self-target',
    });
  });

  it('denies removing another roomAdmin while allowing mute and camera disable', () => {
    expect(canModerateParticipant(adminActor, otherAdmin, 'remove')).toEqual({
      allowed: false,
      reason: 'target-is-admin',
    });
    expect(canModerateParticipant(adminActor, otherAdmin, 'mute')).toEqual({ allowed: true });
    expect(canModerateParticipant(adminActor, otherAdmin, 'disable-camera')).toEqual({
      allowed: true,
    });
  });

  it('allows roomAdmin to mute, disable camera, or remove a regular participant', () => {
    expect(canModerateParticipant(adminActor, regularTarget, 'mute')).toEqual({ allowed: true });
    expect(canModerateParticipant(adminActor, regularTarget, 'disable-camera')).toEqual({
      allowed: true,
    });
    expect(canModerateParticipant(adminActor, regularTarget, 'remove')).toEqual({
      allowed: true,
    });
  });
});

describe('canLockRoom', () => {
  it('returns true only when actor is a roomAdmin', () => {
    expect(canLockRoom(adminActor)).toBe(true);
    expect(canLockRoom(memberActor)).toBe(false);
  });
});
