import { describe, expect, it } from 'vitest';
import type { MediaParticipantSnapshot } from '@domain/entities/MediaConnection';
import {
  mapMediaSnapshotsToStage,
  resolveConnectionMode,
} from '@domain/utils/resolveLiveKitStage';

describe('resolveConnectionMode', () => {
  it('returns live only for non-text rooms with non-empty serverUrl and token', () => {
    expect(
      resolveConnectionMode({
        serverUrl: 'wss://rtc.example.com',
        token: 'ephemeral-jwt',
        roomType: 'voice',
      }),
    ).toBe('live');

    expect(
      resolveConnectionMode({
        serverUrl: ' wss://rtc.example.com ',
        token: ' ephemeral-jwt ',
        roomType: 'video',
      }),
    ).toBe('live');

    expect(
      resolveConnectionMode({
        serverUrl: 'wss://rtc.example.com',
        token: 'ephemeral-jwt',
        roomType: 'p2p',
      }),
    ).toBe('live');
  });

  it('downgrades text rooms and null roomType to demo even when credentials exist', () => {
    expect(
      resolveConnectionMode({
        serverUrl: 'wss://rtc.example.com',
        token: 'ephemeral-jwt',
        roomType: 'text',
      }),
    ).toBe('demo');

    expect(
      resolveConnectionMode({
        serverUrl: 'wss://rtc.example.com',
        token: 'ephemeral-jwt',
        roomType: null,
      }),
    ).toBe('demo');
  });

  it('returns demo when serverUrl or token is missing or whitespace-only', () => {
    expect(resolveConnectionMode({ roomType: 'video' })).toBe('demo');
    expect(
      resolveConnectionMode({ serverUrl: '   ', token: 'jwt', roomType: 'video' }),
    ).toBe('demo');
    expect(
      resolveConnectionMode({
        serverUrl: 'wss://rtc.example.com',
        token: '   ',
        roomType: 'video',
      }),
    ).toBe('demo');
  });
});

describe('mapMediaSnapshotsToStage', () => {
  it('returns empty arrays for empty snapshots', () => {
    expect(mapMediaSnapshotsToStage([])).toEqual({
      participants: [],
      screenShares: [],
    });
  });

  it('maps participant flags and extracts active screen share sessions', () => {
    const snapshots: MediaParticipantSnapshot[] = [
      {
        id: 'p-1',
        displayName: 'Elif Kaya',
        isSpeaking: true,
        isMuted: false,
        isAdmin: true,
        hasVideo: true,
        screenShare: {
          sessionId: 'share-1',
          startedAt: 1000,
          resolution: '1080p',
          frameRate: 60,
        },
      },
      {
        id: 'p-2',
        displayName: 'Can Demir',
        isSpeaking: false,
        isMuted: true,
        isAdmin: false,
        hasVideo: false,
      },
    ];

    const result = mapMediaSnapshotsToStage(snapshots);

    expect(result.participants).toEqual([
      {
        id: 'p-1',
        displayName: 'Elif Kaya',
        presence: 'online',
        isSpeaking: true,
        isMuted: false,
        isAdmin: true,
        hasVideo: true,
      },
      {
        id: 'p-2',
        displayName: 'Can Demir',
        presence: 'online',
        isSpeaking: false,
        isMuted: true,
        isAdmin: false,
        hasVideo: false,
      },
    ]);

    expect(result.screenShares).toEqual([
      {
        id: 'share-1',
        participantId: 'p-1',
        startedAt: 1000,
        resolution: '1080p',
        frameRate: 60,
      },
    ]);
  });
});
