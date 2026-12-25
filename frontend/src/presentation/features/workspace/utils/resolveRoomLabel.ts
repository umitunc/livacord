import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import type { Participant } from '@domain/entities/Participant';
import type { Room } from '@domain/entities/Room';

export type TranslateLabel = (key: TranslationKey) => string;

export function resolveRoomLabel(
  room: Room,
  participantsByRoom: Readonly<Record<string, readonly Participant[]>>,
  roomNameKeys: Readonly<Record<string, TranslationKey>>,
  translate: TranslateLabel,
): string {
  if (room.kind === 'p2p') {
    return participantsByRoom[room.id]?.[0]?.displayName ?? room.customName ?? room.id;
  }

  const nameKey = roomNameKeys[room.id];
  return nameKey ? translate(nameKey) : (room.customName ?? room.id);
}
