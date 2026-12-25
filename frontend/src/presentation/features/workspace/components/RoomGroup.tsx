import type { ReactNode } from 'react';
import type { Participant } from '@domain/entities/Participant';
import type { Room } from '@domain/entities/Room';
import { RoomRow } from './RoomRow';

export interface RoomGroupProps {
  readonly title: string;
  readonly headerAction?: ReactNode;
  readonly rooms: readonly Room[];
  readonly activeRoomId: string | null;
  readonly participantsByRoom: Readonly<Record<string, readonly Participant[]>>;
  readonly resolveLabel: (room: Room) => string;
  readonly onSelectRoom: (roomId: string) => void;
  readonly onStartDirectCall?: (participant: Participant) => void;
}

export function RoomGroup({
  title,
  headerAction,
  rooms,
  activeRoomId,
  participantsByRoom,
  resolveLabel,
  onSelectRoom,
  onStartDirectCall,
}: RoomGroupProps) {
  if (rooms.length === 0) {
    return null;
  }

  return (
    <div className="lc-room-group">
      <div className="lc-room-group__header">
        <p className="lc-section-label">{title}</p>
        {headerAction}
      </div>
      {rooms.map((room) => (
        <RoomRow
          key={room.id}
          room={room}
          label={resolveLabel(room)}
          isActive={room.id === activeRoomId}
          participants={participantsByRoom[room.id] ?? []}
          onSelect={onSelectRoom}
          onStartDirectCall={onStartDirectCall}
        />
      ))}
    </div>
  );
}
