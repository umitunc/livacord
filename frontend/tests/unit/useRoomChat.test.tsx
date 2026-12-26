import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Participant } from '@domain/entities/Participant';
import { MAX_CHAT_MESSAGE_LENGTH } from '@domain/utils/validateChatMessage';
import { useRoomChat } from '@presentation/features/chat/hooks/useRoomChat';
import { renderHook, type TestRoot } from './support/reactTestRoot';

const AUTHOR: Participant = {
  id: 'kerem-celik',
  displayName: 'Kerem Çelik',
  presence: 'online',
  isSpeaking: false,
  isMuted: false,
  isAdmin: false,
  hasVideo: false,
};

let mounted: TestRoot | null = null;

function renderChat(initialRoom: string | null) {
  const hook = renderHook((roomId: string | null) => useRoomChat(roomId, AUTHOR), initialRoom);
  mounted = hook.root;
  return hook;
}

afterEach(() => {
  mounted?.unmount();
  mounted = null;
});

describe('useRoomChat', () => {
  it('loads the mock messages and pinned notes of the room', () => {
    const { current } = renderChat('sprint-review-stage');
    expect(current().messages).toHaveLength(4);
    expect(current().pinnedNotes).toHaveLength(1);
  });

  it('returns empty lists for a room without chat data', () => {
    const { current } = renderChat('direct-zeynep-demir');
    expect(current().messages).toEqual([]);
    expect(current().pinnedNotes).toEqual([]);
  });

  it('appends a sent message with the trimmed body and author', () => {
    const { current } = renderChat('direct-zeynep-demir');
    let result: unknown;
    act(() => {
      result = current().sendMessage('  Merhaba  ');
    });

    expect(result).toBeNull();
    expect(current().messages).toHaveLength(1);
    expect(current().messages[0]).toMatchObject({
      roomId: 'direct-zeynep-demir',
      authorId: AUTHOR.id,
      authorName: AUTHOR.displayName,
      body: 'Merhaba',
    });
  });

  it('rejects blank and too long messages without changing the list', () => {
    const { current } = renderChat('direct-zeynep-demir');
    let blank: unknown;
    let tooLong: unknown;
    act(() => {
      blank = current().sendMessage('   ');
      tooLong = current().sendMessage('a'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1));
    });

    expect(blank).toBe('messageEmpty');
    expect(tooLong).toBe('messageTooLong');
    expect(current().messages).toEqual([]);
  });

  it('pins a note to the active room', () => {
    const { current } = renderChat('sprint-review-stage');
    act(() => {
      current().pinNote(' Demo cuma 14:00 ');
    });

    expect(current().pinnedNotes).toHaveLength(2);
    expect(current().pinnedNotes[1]).toMatchObject({
      roomId: 'sprint-review-stage',
      items: ['Demo cuma 14:00'],
    });
  });

  it('rejects a blank note', () => {
    const { current } = renderChat('sprint-review-stage');
    let result: unknown;
    act(() => {
      result = current().pinNote('  ');
    });
    expect(result).toBe('messageEmpty');
    expect(current().pinnedNotes).toHaveLength(1);
  });

  it('keeps messages per room when switching rooms and coming back', () => {
    const { current, rerender } = renderChat('direct-zeynep-demir');
    act(() => {
      current().sendMessage('Zeynep için not');
    });

    rerender('sprint-review-stage');
    expect(current().messages.map((message) => message.body)).not.toContain('Zeynep için not');

    rerender('direct-zeynep-demir');
    expect(current().messages.map((message) => message.body)).toEqual(['Zeynep için not']);
  });

  it('ignores actions when no call room is active', () => {
    const { current } = renderChat(null);
    let result: unknown;
    act(() => {
      result = current().sendMessage('Merhaba');
    });
    expect(result).toBeNull();
    expect(current().messages).toEqual([]);
  });
});
